'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { Plus, Trash2, Edit, Play } from 'lucide-react';

interface Room {
    _id: string;
    name: string;
    description?: string;
    questions: any[];
    settings: {
        minPlayers: number;
        maxPlayers: number;
        boardSize: number;
    };
    createdAt: string;
}

export default function DashboardPage() {
    const router = useRouter();
    const { teacher, token, logout, isAuthenticated } = useAuthStore();
    const [rooms, setRooms] = useState<Room[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newRoomName, setNewRoomName] = useState('');
    const [newRoomDesc, setNewRoomDesc] = useState('');

    useEffect(() => {
        if (!isAuthenticated()) {
            router.push('/auth');
            return;
        }
        fetchRooms();
    }, [token]);

    const handleLogout = () => {
        logout();
        router.push('/auth');
    };

    const fetchRooms = async () => {
        try {
            const response = await fetch('/api/rooms', {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            const data = await response.json();
            setRooms(data.rooms || []);
        } catch (error) {
            console.error('Failed to fetch rooms:', error);
        } finally {
            setLoading(false);
        }
    };

    const createRoom = async () => {
        if (!newRoomName.trim()) return;

        try {
            const response = await fetch('/api/rooms', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    name: newRoomName,
                    description: newRoomDesc,
                }),
            });

            if (response.ok) {
                setNewRoomName('');
                setNewRoomDesc('');
                setShowCreateModal(false);
                fetchRooms();
            }
        } catch (error) {
            console.error('Failed to create room:', error);
        }
    };

    const deleteRoom = async (roomId: string) => {
        if (!confirm('Are you sure you want to delete this room?')) return;

        try {
            const response = await fetch(`/api/rooms/${roomId}`, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (response.ok) {
                fetchRooms();
            }
        } catch (error) {
            console.error('Failed to delete room:', error);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-xl">Loading...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50">
            {/* Header */}
            <nav className="bg-white shadow-sm border-b">
                <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-gray-800">🎲 Teacher Dashboard</h1>
                    <div className="flex items-center gap-4">
                        <span className="text-sm text-gray-600">Welcome, {teacher?.name}!</span>
                        <button
                            onClick={handleLogout}
                            className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 py-8">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-3xl font-bold text-gray-800">My Rooms</h2>
                    <div className="flex gap-3">

                        <button
                            onClick={() => setShowCreateModal(true)}
                            className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-medium transition shadow-lg hover:shadow-xl"
                        >
                            <Plus size={20} />
                            Create New Room
                        </button>
                    </div>
                </div>

                {/* Rooms Grid */}
                {rooms.length === 0 ? (
                    <div className="text-center py-16">
                        <p className="text-gray-500 text-lg mb-4">No rooms yet. Create your first room to get started!</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {rooms.map((room) => (
                            <div
                                key={room._id}
                                className="bg-white rounded-xl shadow-md hover:shadow-xl transition p-6 border border-gray-100"
                            >
                                <h3 className="text-xl font-bold text-gray-800 mb-2">{room.name}</h3>
                                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                                    {room.description || 'No description'}
                                </p>

                                <div className="flex items-center gap-4 mb-4 text-sm text-gray-500">
                                    <span>📝 {room.questions?.length || 0} Questions</span>
                                    <span>👥 {room.settings.minPlayers}-{room.settings.maxPlayers} Players</span>
                                </div>

                                <div className="flex gap-2">
                                    <button
                                        onClick={() => router.push(`/game/${room._id}`)}
                                        className="flex-1 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg transition font-medium"
                                    >
                                        <Play size={16} />
                                        Play
                                    </button>
                                    <button
                                        onClick={() => router.push(`/room/${room._id}`)}
                                        className="flex items-center justify-center bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition"
                                    >
                                        <Edit size={16} />
                                    </button>
                                    <button
                                        onClick={() => deleteRoom(room._id)}
                                        className="flex items-center justify-center bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* Create Room Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl">
                        <h3 className="text-2xl font-bold mb-6">Create New Room</h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Room Name *
                                </label>
                                <input
                                    type="text"
                                    value={newRoomName}
                                    onChange={(e) => setNewRoomName(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="e.g., Math Class 5A"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Description
                                </label>
                                <textarea
                                    value={newRoomDesc}
                                    onChange={(e) => setNewRoomDesc(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    rows={3}
                                    placeholder="Optional description"
                                />
                            </div>
                        </div>

                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={() => setShowCreateModal(false)}
                                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={createRoom}
                                className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
                            >
                                Create
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
