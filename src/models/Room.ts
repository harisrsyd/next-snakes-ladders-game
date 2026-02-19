import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IQuestion {
    text: string;
    options: string[];
    correctAnswer: number; // Index of the correct option (0-3)
    type: 'ladder' | 'snake' | 'both'; // Type determines when question appears
}

export interface IRoom extends Document {
    _id: mongoose.Types.ObjectId;
    teacherId: mongoose.Types.ObjectId;
    name: string;
    description?: string;
    questions: IQuestion[];
    settings: {
        minPlayers: number;
        maxPlayers: number;
        boardSize: number; // 64 (8x8) or 100 (10x10)
    };
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const QuestionSchema: Schema = new Schema({
    text: {
        type: String,
        required: [true, 'Question text is required'],
    },
    options: {
        type: [String],
        required: [true, 'Options are required'],
        validate: {
            validator: (v: string[]) => v.length === 4,
            message: 'Must have exactly 4 options',
        },
    },
    correctAnswer: {
        type: Number,
        required: [true, 'Correct answer index is required'],
        min: 0,
        max: 3,
    },
    type: {
        type: String,
        enum: ['ladder', 'snake', 'both'],
        default: 'both',
    },
});

const RoomSchema: Schema = new Schema(
    {
        teacherId: {
            type: Schema.Types.ObjectId,
            ref: 'Teacher',
            required: true,
        },
        name: {
            type: String,
            required: [true, 'Room name is required'],
            trim: true,
        },
        description: {
            type: String,
            trim: true,
        },
        questions: {
            type: [QuestionSchema],
            default: [],
        },
        settings: {
            minPlayers: {
                type: Number,
                default: 2,
                min: 2,
            },
            maxPlayers: {
                type: Number,
                default: 6,
                max: 6,
            },
            boardSize: {
                type: Number,
                enum: [64, 100],
                default: 100,
            },
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

const Room: Model<IRoom> =
    (mongoose.models.Room as Model<IRoom>) || mongoose.model<IRoom>('Room', RoomSchema);

export default Room;
