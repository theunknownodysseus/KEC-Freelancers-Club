import mongoose, { Schema, Document } from 'mongoose';

export interface IApplication extends Document {
    id: string;
    user_id: string;
    status: 'pending' | 'approved' | 'rejected';
    submitted_at: Date;
    reviewed_at?: Date;
}

const ApplicationSchema = new Schema<IApplication>(
    {
        id: { type: String, required: true, unique: true, index: true },
        user_id: { type: String, required: true, index: true },
        status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
        submitted_at: { type: Date, default: Date.now },
        reviewed_at: { type: Date },
    },
    { collection: 'applications' }
);

export const Application = mongoose.model<IApplication>('Application', ApplicationSchema);
