import mongoose, { Schema, Document } from 'mongoose';

export interface IProject extends Document {
    id: string;
    user_id: string;
    title: string;
    link: string;
    description: string;
    image_url: string;
    readme_content: string;
    gallery_images: string[];
    tech_stack: string[];
    created_at: Date;
    updated_at: Date;
}

const ProjectSchema = new Schema<IProject>(
    {
        id: { type: String, required: true, unique: true, index: true },
        user_id: { type: String, required: true, index: true },
        title: { type: String, required: true },
        link: { type: String, required: true },
        description: { type: String, required: true },
        image_url: { type: String, default: '' },
        readme_content: { type: String, default: '' },
        gallery_images: { type: [String], default: [] },
        tech_stack: { type: [String], default: [] },
        created_at: { type: Date, default: Date.now },
        updated_at: { type: Date, default: Date.now },
    },
    { collection: 'projects' }
);

export const Project = mongoose.model<IProject>('Project', ProjectSchema);
