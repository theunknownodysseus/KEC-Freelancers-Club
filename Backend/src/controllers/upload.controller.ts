import { Request, Response } from 'express';
import { CloudinaryService } from '../services/cloudinary.service.js';
import { User } from '../models/User.js';
import { Project } from '../models/Project.js';

export class UploadController {
    /**
     * Upload profile image
     */
    static async uploadProfileImage(req: Request, res: Response) {
        try {
            if (!req.file || !req.user) {
                return res.status(400).json({ error: 'No file uploaded or user not authenticated' });
            }

            const user = await User.findOne({ id: req.user.userId });
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }

            const url = await CloudinaryService.uploadProfileImage(
                req.file.buffer,
                req.file.originalname,
                req.file.mimetype,
                user.id
            );

            res.json({ url });
        } catch (error: any) {
            console.error('Upload profile image error:', error);
            res.status(500).json({ error: 'Failed to upload image' });
        }
    }

    static async uploadBannerImage(req: Request, res: Response) {
        try {
            if (!req.file || !req.user) {
                return res.status(400).json({ error: 'No file uploaded or user not authenticated' });
            }

            const user = await User.findOne({ id: req.user.userId });
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }

            const url = await CloudinaryService.uploadBannerImage(
                req.file.buffer,
                req.file.originalname,
                req.file.mimetype,
                user.id
            );

            res.json({ url });
        } catch (error: any) {
            console.error('Upload banner image error:', error);
            res.status(500).json({ error: 'Failed to upload image' });
        }
    }

    static async uploadProjectImage(req: Request, res: Response) {
        try {
            if (!req.file || !req.user) {
                return res.status(400).json({ error: 'No file uploaded or user not authenticated' });
            }

            const user = await User.findOne({ id: req.user.userId });
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }

            // Extract projectId from request body or generate one
            const projectId = req.body?.projectId || `project-${Date.now()}`;

            const url = await CloudinaryService.uploadProjectImage(
                req.file.buffer,
                req.file.originalname,
                req.file.mimetype,
                user.id,
                projectId
            );

            res.json({ url });
        } catch (error: any) {
            console.error('Upload project image error:', error);
            res.status(500).json({ error: 'Failed to upload image' });
        }
    }

    /**
     * Upload README file for a project
     */
    static async uploadProjectReadme(req: Request, res: Response) {
        try {
            if (!req.file || !req.user) {
                return res.status(400).json({ error: 'No file uploaded or user not authenticated' });
            }

            const { projectId } = req.body;
            if (!projectId) {
                return res.status(400).json({ error: 'Project ID is required' });
            }

            // Verify project exists and belongs to user
            const project = await Project.findOne({ id: projectId, user_id: req.user.userId });
            if (!project) {
                return res.status(404).json({ error: 'Project not found or unauthorized' });
            }

            // Read file content as text
            const readmeContent = req.file.buffer.toString('utf-8');

            // Update project with README content
            await Project.findOneAndUpdate(
                { id: projectId },
                {
                    readme_content: readmeContent,
                    updated_at: new Date(),
                },
                { new: true }
            );

            res.json({ 
                message: 'README uploaded successfully',
                content: readmeContent 
            });
        } catch (error: any) {
            console.error('Upload README error:', error);
            res.status(500).json({ error: 'Failed to upload README' });
        }
    }

    /**
     * Upload gallery image for a project
     */
    static async uploadGalleryImage(req: Request, res: Response) {
        try {
            if (!req.file || !req.user) {
                return res.status(400).json({ error: 'No file uploaded or user not authenticated' });
            }

            const { projectId } = req.body;
            if (!projectId) {
                return res.status(400).json({ error: 'Project ID is required' });
            }

            // Verify project exists and belongs to user
            const project = await Project.findOne({ id: projectId, user_id: req.user.userId });
            if (!project) {
                return res.status(404).json({ error: 'Project not found or unauthorized' });
            }

            const user = await User.findOne({ id: req.user.userId });
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }

            // Upload to Cloudinary
            const url = await CloudinaryService.uploadProjectImage(
                req.file.buffer,
                req.file.originalname,
                req.file.mimetype,
                user.id,
                projectId
            );

            // Add to gallery_images array
            const updatedProject = await Project.findOneAndUpdate(
                { id: projectId },
                {
                    $push: { gallery_images: url },
                    updated_at: new Date(),
                },
                { new: true }
            );

            res.json({ 
                url,
                message: 'Gallery image uploaded successfully',
                totalImages: updatedProject?.gallery_images?.length || 0
            });
        } catch (error: any) {
            console.error('Upload gallery image error:', error);
            res.status(500).json({ error: 'Failed to upload gallery image' });
        }
    }
}
