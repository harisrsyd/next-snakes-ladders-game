'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { Plus, Trash2, Save, ArrowLeft } from 'lucide-react';

interface Question {
    text: string;
    options: string[];
    correctAnswer: number;
    type: 'ladder' | 'snake' | 'both';
}

interface Room {
    _id: string;
    name: string;
    description?: string;
    questions: Question[];
    settings: {
        minPlayers: number;
        maxPlayers: number;
        boardSize: number;
    };
}

export default function RoomEditor({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const { id } = use(params);
    const { token, isAuthenticated } = useAuthStore();
    const [room, setRoom] = useState<Room | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);


    useEffect(() => {
        if (!isAuthenticated()) {
            router.push('/auth');
            return;
        }
        fetchRoom();
    }, [token]);

    const fetchRoom = async () => {
        try {
            const response = await fetch(`/api/rooms/${id}`);
            const data = await response.json();
            setRoom(data.room);
        } catch (error) {
            console.error('Failed to fetch room:', error);
        } finally {
            setLoading(false);
        }
    };

    const addQuestion = () => {
        if (!room) return;
        const newQuestion: Question = {
            text: '',
            options: ['', '', '', ''],
            correctAnswer: 0,
            type: 'both',
        };
        setRoom({
            ...room,
            questions: [...room.questions, newQuestion],
        });
    };

    const updateQuestion = (index: number, field: keyof Question, value: any) => {
        if (!room) return;
        const updated = [...room.questions];
        updated[index] = { ...updated[index], [field]: value };
        setRoom({ ...room, questions: updated });
    };

    const updateOption = (questionIndex: number, optionIndex: number, value: string) => {
        if (!room) return;
        const updated = [...room.questions];
        const options = [...updated[questionIndex].options];
        options[optionIndex] = value;
        updated[questionIndex] = { ...updated[questionIndex], options };
        setRoom({ ...room, questions: updated });
    };

    const deleteQuestion = (index: number) => {
        if (!room) return;
        const updated = room.questions.filter((_, i) => i !== index);
        setRoom({ ...room, questions: updated });
    };

    const saveRoom = async () => {
        if (!room) return;
        setSaving(true);

        try {
            const response = await fetch(`/api/rooms/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    questions: room.questions,
                    settings: room.settings,
                    name: room.name,
                    description: room.description,
                }),
            });

            if (response.ok) {
                alert('Room saved successfully!');
                router.push('/dashboard');
            } else {
                alert('Failed to save room');
            }
        } catch (error) {
            console.error('Failed to save room:', error);
            alert('Error saving room');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    }

    if (!room) {
        return <div className="min-h-screen flex items-center justify-center">Room not found</div>;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50">
            {/* Header */}
            <nav className="bg-white shadow-sm border-b sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => router.push('/dashboard')}
                            className="p-2 hover:bg-gray-100 rounded-lg transition"
                        >
                            <ArrowLeft size={20} />
                        </button>
                        <h1 className="text-2xl font-bold text-gray-800">{room.name}</h1>
                    </div>
                    <button
                        onClick={saveRoom}
                        disabled={saving}
                        className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg font-medium transition disabled:opacity-50"
                    >
                        <Save size={18} />
                        {saving ? 'Saving...' : 'Save Room'}
                    </button>
                </div>
            </nav>

            {/* Main Content */}
            <main className="max-w-5xl mx-auto px-4 py-8">
                {/* Question Bank */}
                <div className="mb-6 flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-gray-800">Room Questions ({room.questions.length})</h2>
                    <div className="flex gap-3">

                        <button
                            onClick={addQuestion}
                            className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition"
                        >
                            <Plus size={18} />
                            Add Question
                        </button>
                    </div>
                </div>

                {/* Questions List */}
                <div className="space-y-6">
                    {room.questions.length === 0 ? (
                        <p className="text-center text-gray-500 py-8">No questions yet. Add your first question!</p>
                    ) : (
                        room.questions.map((question, qIndex) => (
                            <div key={qIndex} className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="text-lg font-semibold text-gray-800">Question {qIndex + 1}</h3>
                                    <button
                                        onClick={() => deleteQuestion(qIndex)}
                                        className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>

                                {/* Question Text */}
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Question Text</label>
                                    <textarea
                                        value={question.text}
                                        onChange={(e) => updateQuestion(qIndex, 'text', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        rows={2}
                                        placeholder="Enter your question here..."
                                    />
                                </div>

                                {/* Options */}
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Options</label>
                                    <div className="grid gap-3">
                                        {question.options.map((option, oIndex) => (
                                            <div key={oIndex} className="flex items-center gap-3">
                                                <input
                                                    type="radio"
                                                    checked={question.correctAnswer === oIndex}
                                                    onChange={() => updateQuestion(qIndex, 'correctAnswer', oIndex)}
                                                    className="w-5 h-5 text-green-500"
                                                />
                                                <input
                                                    type="text"
                                                    value={option}
                                                    onChange={(e) => updateOption(qIndex, oIndex, e.target.value)}
                                                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                    placeholder={`Option ${oIndex + 1}`}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                    <p className="text-xs text-gray-500 mt-2">Select the correct answer by clicking the radio button</p>
                                </div>

                                {/* Question Type */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Question Type</label>
                                    <select
                                        value={question.type}
                                        onChange={(e) => updateQuestion(qIndex, 'type', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    >
                                        <option value="ladder">Ladder (Correct=Climb, Wrong=Stay)</option>
                                        <option value="snake">Snake (Correct=Stay, Wrong=Descend)</option>
                                        <option value="both">Both (Used for all)</option>
                                    </select>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </main>
            {/* Bank Import Modal */}

        </div>
    );
}
