import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Teacher from '@/models/Teacher';
import { hashPassword } from '@/lib/bcrypt';
import { generateToken } from '@/lib/jwt';

export async function POST(request: NextRequest) {
    try {
        await dbConnect();

        const { name, email, password } = await request.json();

        // Validation
        if (!name || !email || !password) {
            return NextResponse.json(
                { error: 'All fields are required' },
                { status: 400 }
            );
        }

        if (password.length < 6) {
            return NextResponse.json(
                { error: 'Password must be at least 6 characters' },
                { status: 400 }
            );
        }

        // Check if teacher already exists
        const existingTeacher = await Teacher.findOne({ email: email.toLowerCase() });
        if (existingTeacher) {
            return NextResponse.json(
                { error: 'Email already registered' },
                { status: 400 }
            );
        }

        // Hash password
        const hashedPassword = await hashPassword(password);

        // Create teacher
        const teacher = await Teacher.create({
            name,
            email: email.toLowerCase(),
            password: hashedPassword,
        });

        // Generate token
        const token = generateToken({
            teacherId: teacher._id.toString(),
            email: teacher.email,
        });

        return NextResponse.json(
            {
                message: 'Teacher registered successfully',
                teacher: {
                    id: teacher._id,
                    name: teacher.name,
                    email: teacher.email,
                },
                token,
            },
            { status: 201 }
        );
    } catch (error: any) {
        console.error('Signup error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
