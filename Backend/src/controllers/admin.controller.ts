import { Request, Response } from 'express';
import { User } from '../models/User.js';
import { Project } from '../models/Project.js';

export class AdminController {
    /**
     * Get all pending users
     */
    static async getPendingUsers(req: Request, res: Response) {
        try {
            const pendingUsers = await User.find({ status: 'pending' });

            const usersWithProjects = await Promise.all(
                pendingUsers.map(async (user) => {
                    const projects = await Project.find({ user_id: user.id });

                    return {
                        id: user.id,
                        name: user.name,
                        email: user.email,
                        role: user.role,
                        status: user.status,
                        tagline: user.tagline,
                        bio: user.bio,
                        techStack: user.tech_stack,
                        profileImage: user.profile_image_url,
                        bannerImage: user.banner_image_url,
                        availability: user.availability,
                        rate: user.rate,
                        experience: user.experience,
                        socials: {
                            github: user.github,
                            linkedin: user.linkedin,
                            portfolio: user.portfolio,
                        },
                        projects: projects.map(p => ({
                            title: p.title,
                            link: p.link,
                            description: p.description,
                            image: p.image_url,
                        })),
                    };
                })
            );

            res.json(usersWithProjects);
        } catch (error: any) {
            console.error('Get pending users error:', error);
            res.status(500).json({ error: 'Failed to get pending users' });
        }
    }

    /**
     * Approve a user
     */
    static async approveUser(req: Request, res: Response) {
        try {
            const { id } = req.params;

            const user = await User.findOneAndUpdate(
                { id },
                {
                    status: 'approved',
                    updated_at: new Date(),
                },
                { new: true }
            );

            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }

            res.json({ message: 'User approved successfully' });
        } catch (error: any) {
            console.error('Approve user error:', error);
            res.status(500).json({ error: 'Failed to approve user' });
        }
    }

    /**
     * Reject a user
     */
    static async rejectUser(req: Request, res: Response) {
        try {
            const { id } = req.params;

            // Delete the user and their projects
            await User.deleteOne({ id });
            await Project.deleteMany({ user_id: id });

            res.json({ message: 'User rejected successfully' });
        } catch (error: any) {
            console.error('Reject user error:', error);
            res.status(500).json({ error: 'Failed to reject user' });
        }
    }
}
