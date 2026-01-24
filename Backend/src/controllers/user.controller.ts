import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { User } from '../models/User.js';
import { Project } from '../models/Project.js';

export class UserController {
    /**
     * Get user by ID
     */
    static async getUserById(req: Request, res: Response) {
        try {
            const { id } = req.params;

            const user = await User.findOne({ id });

            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }

            // Get user's projects
            const projects = await Project.find({ user_id: id });

            res.json({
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
                    id: p.id,
                    title: p.title,
                    link: p.link,
                    description: p.description,
                    image: p.image_url,
                })),
            });
        } catch (error: any) {
            console.error('Get user error:', error);
            res.status(500).json({ error: 'Failed to get user' });
        }
    }

    /**
     * Get all approved users
     */
    static async getAllUsers(req: Request, res: Response) {
        try {
            const users = await User.find({ status: 'approved' });

            const usersWithProjects = await Promise.all(
                users.map(async (user) => {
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
                            id: p.id,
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
            console.error('Get all users error:', error);
            res.status(500).json({ error: 'Failed to get users' });
        }
    }

    /**
     * Update user profile
     */
    static async updateProfile(req: Request, res: Response) {
        try {
            const { id } = req.params;

            // Ensure user can only update their own profile (unless admin)
            if (req.user?.userId !== id && req.user?.role !== 'admin') {
                return res.status(403).json({ error: 'Unauthorized' });
            }

            const updates = req.body;
            const now = new Date();

            // Convert techStack array if provided
            if (updates.techStack && Array.isArray(updates.techStack)) {
                updates.tech_stack = updates.techStack;
                delete updates.techStack;
            }

            // Handle socials object
            if (updates.socials) {
                updates.github = updates.socials.github || '';
                updates.linkedin = updates.socials.linkedin || '';
                updates.portfolio = updates.socials.portfolio || '';
                delete updates.socials;
            }

            // Map frontend field names to backend
            if (updates.profileImage !== undefined) {
                updates.profile_image_url = updates.profileImage;
                delete updates.profileImage;
            }
            if (updates.bannerImage !== undefined) {
                updates.banner_image_url = updates.bannerImage;
                delete updates.bannerImage;
            }

            updates.updated_at = now;

            const user = await User.findOneAndUpdate(
                { id },
                updates,
                { new: true }
            );

            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }

            res.json({ message: 'Profile updated successfully' });
        } catch (error: any) {
            console.error('Update profile error:', error);
            res.status(500).json({ error: 'Failed to update profile' });
        }
    }

    /**
     * Complete onboarding
     */
    static async completeOnboarding(req: Request, res: Response) {
        try {
            const { id } = req.params;

            // Ensure user can only complete their own onboarding
            if (req.user?.userId !== id) {
                return res.status(403).json({ error: 'Unauthorized' });
            }

            const {
                tagline,
                bio,
                techStack,
                bannerImage,
                profileImage,
                availability,
                rate,
                experience,
                socials,
                projects,
            } = req.body;

            const now = new Date();

            // Update user profile
            await User.findOneAndUpdate(
                { id },
                {
                    tagline: tagline || '',
                    bio: bio || '',
                    tech_stack: Array.isArray(techStack) ? techStack : [],
                    banner_image_url: bannerImage || '',
                    profile_image_url: profileImage || '',
                    availability: availability || '',
                    rate: rate || '',
                    experience: experience || '',
                    github: socials?.github || '',
                    linkedin: socials?.linkedin || '',
                    portfolio: socials?.portfolio || '',
                    status: 'approved',
                    updated_at: now,
                },
                { new: true }
            );

            // Add projects
            if (projects && Array.isArray(projects)) {
                for (const project of projects) {
                    if (project.title && project.description) {
                        const newProject = new Project({
                            id: uuidv4(),
                            user_id: id,
                            title: project.title,
                            link: project.link || '',
                            description: project.description,
                            image_url: project.image || '',
                            readme_content: project.readme || '',
                            gallery_images: Array.isArray(project.gallery) ? project.gallery : [],
                            tech_stack: Array.isArray(project.techStack) ? project.techStack : [],
                            created_at: now,
                            updated_at: now,
                        });
                        await newProject.save();
                    }
                }
            }

            res.json({ message: 'Onboarding completed successfully' });
        } catch (error: any) {
            console.error('Complete onboarding error:', error);
            res.status(500).json({ error: 'Failed to complete onboarding' });
        }
    }

    /**
     * Get all projects from approved users
     */
    static async getAllProjects(req: Request, res: Response) {
        try {
            const approvedUsers = await User.find({ status: 'approved' });
            const approvedUserIds = new Set(approvedUsers.map(u => u.id));

            const allProjects = await Project.find();

            // Only show projects from approved users
            const filteredProjects = allProjects.filter(p => approvedUserIds.has(p.user_id));

            // Enrich projects with user info
            const enrichedProjects = filteredProjects.map(p => {
                const user = approvedUsers.find(u => u.id === p.user_id);
                return {
                    id: p.id,
                    user_id: p.user_id,
                    title: p.title,
                    link: p.link,
                    description: p.description,
                    image: p.image_url,
                    member: user?.name || 'Unknown',
                    category: p.description.split(' ')[0] || 'Project',
                    techStack: p.tech_stack || [],
                    galleryImages: p.gallery_images || []
                };
            });

            res.json(enrichedProjects);
        } catch (error: any) {
            console.error('Get all projects error:', error);
            res.status(500).json({ error: 'Failed to get projects' });
        }
    }

    /**
     * Get project by ID
     */
    static async getProjectById(req: Request, res: Response) {
        try {
            const { id } = req.params;

            const project = await Project.findOne({ id });

            if (!project) {
                return res.status(404).json({ error: 'Project not found' });
            }

            const user = await User.findOne({ id: project.user_id });

            res.json({
                id: project.id,
                user_id: project.user_id,
                title: project.title,
                link: project.link,
                description: project.description,
                image: project.image_url,
                readme: project.readme_content,
                galleryImages: project.gallery_images || [],
                techStack: project.tech_stack || [],
                member: user?.name || 'Unknown',
                memberId: user?.id,
                category: project.description.split(' ')[0] || 'Project',
                user: user ? {
                    name: user.name,
                    tagline: user.tagline,
                    profileImage: user.profile_image_url
                } : null
            });
        } catch (error: any) {
            console.error('Get project error:', error);
            res.status(500).json({ error: 'Failed to get project' });
        }
    }
}
