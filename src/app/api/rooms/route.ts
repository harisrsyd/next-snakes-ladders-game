import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Room from '@/models/Room';
import { verifyToken } from '@/lib/jwt';

// GET all rooms for a teacher
export async function GET(request: NextRequest) {
    try {
        await dbConnect();

        // Get token from Authorization header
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

        // Get all rooms for this teacher
        const rooms = await Room.find({ teacherId: payload.teacherId });

        return NextResponse.json({ rooms });
    } catch (error: any) {
        console.error('Get rooms error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// POST create new room
export async function POST(request: NextRequest) {
    try {
        await dbConnect();

        // Get token from Authorization header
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

        const { name, description, settings } = await request.json();

        // Validation
        if (!name) {
            return NextResponse.json(
                { error: 'Room name is required' },
                { status: 400 }
            );
        }

        // Create room
        const room = await Room.create({
            teacherId: payload.teacherId,
            name,
            description,
            settings: settings || {},
        });

        return NextResponse.json({ room }, { status: 201 });
    } catch (error: any) {
        console.error('Create room error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
