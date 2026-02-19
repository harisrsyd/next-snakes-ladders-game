import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Room from '@/models/Room';
import { verifyToken } from '@/lib/jwt';
import mongoose from 'mongoose';

type Params = {
    params: Promise<{
        id: string;
    }>;
};

// GET single room
export async function GET(request: NextRequest, { params }: Params) {
    try {
        const { id } = await params;
        await dbConnect();

        const room = await Room.findById(id);

        if (!room) {
            return NextResponse.json(
                { error: 'Room not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ room });
    } catch (error: any) {
        console.error('Get room error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// PUT update room
export async function PUT(request: NextRequest, { params }: Params) {
    try {
        const { id } = await params;
        await dbConnect();

        // Verify authentication
        const authHeader = request.headers.get('authorization');
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const token = authHeader.substring(7);
        const payload = verifyToken(token);

        if (!payload) {
            return NextResponse.json(
                { error: 'Invalid or expired token' },
                { status: 401 }
            );
        }

        const { name, description, settings, questions } = await request.json();

        // Find room and verify ownership
        const room = await Room.findById(id);
        if (!room) {
            return NextResponse.json(
                { error: 'Room not found' },
                { status: 404 }
            );
        }

        if (room.teacherId.toString() !== payload.teacherId) {
            return NextResponse.json(
                { error: 'Unauthorized to update this room' },
                { status: 403 }
            );
        }

        // Update room
        if (name) room.name = name;
        if (description !== undefined) room.description = description;
        if (settings) room.settings = { ...room.settings, ...settings };
        if (questions) room.questions = questions;

        await room.save();

        return NextResponse.json({ room });
    } catch (error: any) {
        console.error('Update room error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// DELETE room
export async function DELETE(request: NextRequest, { params }: Params) {
    try {
        const { id } = await params;
        await dbConnect();

        // Verify authentication
        const authHeader = request.headers.get('authorization');
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const token = authHeader.substring(7);
        const payload = verifyToken(token);

        if (!payload) {
            return NextResponse.json(
                { error: 'Invalid or expired token' },
                { status: 401 }
            );
        }

        // Find room and verify ownership
        const room = await Room.findById(id);
        if (!room) {
            return NextResponse.json(
                { error: 'Room not found' },
                { status: 404 }
            );
        }

        if (room.teacherId.toString() !== payload.teacherId) {
            return NextResponse.json(
                { error: 'Unauthorized to delete this room' },
                { status: 403 }
            );
        }

        await Room.findByIdAndDelete(id);

        return NextResponse.json({ message: 'Room deleted successfully' });
    } catch (error: any) {
        console.error('Delete room error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
