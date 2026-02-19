import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ITeacher extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    email: string;
    password: string;
    createdAt: Date;
    updatedAt: Date;
}

const TeacherSchema: Schema = new Schema(
    {
        name: {
            type: String,
            required: [true, 'Please provide a name'],
            trim: true,
        },
        email: {
            type: String,
            required: [true, 'Please provide an email'],
            unique: true,
            lowercase: true,
            trim: true,
        },
        password: {
            type: String,
            required: [true, 'Please provide a password'],
            minlength: [6, 'Password must be at least 6 characters'],
            select: false, // Don't return password by default
        },
    },
    {
        timestamps: true,
    }
);

// Prevent model recompilation in development
const Teacher: Model<ITeacher> =
    (mongoose.models.Teacher as Model<ITeacher>) || mongoose.model<ITeacher>('Teacher', TeacherSchema);

export default Teacher;
