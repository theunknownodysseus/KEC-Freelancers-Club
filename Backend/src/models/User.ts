import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
    id: string;
    name: string;
    email: string;
    password_hash: string;
    role: 'user' | 'admin';
    status: 'incomplete' | 'pending' | 'approved' | 'rejected';
    tagline: string;
    bio: string;
    tech_stack: string[];
    profile_image_url: string;
    banner_image_url: string;
    availability: string;
    rate: string;
    experience: string;
    github: string;
    linkedin: string;
    portfolio: string;
    created_at: Date;
    updated_at: Date;
}

const UserSchema = new Schema<IUser>(
    {
        id: { type: String, required: true, unique: true, index: true },
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true, index: true },
        password_hash: { type: String, required: true },
        role: { type: String, enum: ['user', 'admin'], default: 'user' },
        status: { type: String, enum: ['incomplete', 'pending', 'approved', 'rejected'], default: 'incomplete' },
        tagline: { type: String, default: '' },
        bio: { type: String, default: '' },
        tech_stack: { type: [String], default: [] },
        profile_image_url: { type: String, default: '' },
        banner_image_url: { type: String, default: '' },
        availability: { type: String, default: '' },
        rate: { type: String, default: '' },
        experience: { type: String, default: '' },
        github: { type: String, default: '' },
        linkedin: { type: String, default: '' },
        portfolio: { type: String, default: '' },
        created_at: { type: Date, default: Date.now },
        updated_at: { type: Date, default: Date.now },
    },
    { collection: 'users' }
);

export const User = mongoose.model<IUser>('User', UserSchema);
