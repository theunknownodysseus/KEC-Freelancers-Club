import { cloudinary } from '../config/cloudinary.js';
import { Readable } from 'stream';

export class CloudinaryService {
    /**
     * Upload a file to Cloudinary
     */
    static async uploadFile(
        fileBuffer: Buffer,
        fileName: string,
        mimeType: string,
        folder?: string
    ): Promise<string> {
        if (!cloudinary.config().cloud_name) {
            throw new Error('Cloudinary not configured');
        }

        try {
            // Determine resource type
            const resourceType = mimeType.startsWith('image/') ? 'image' : 'auto';

            // Create upload options
            const uploadOptions: any = {
                resource_type: resourceType,
                public_id: `${folder ? folder + '/' : ''}${Date.now()}-${fileName.replace(/\s+/g, '-').replace(/[^a-zA-Z0-9-_.]/g, '')}`,
                overwrite: true,
            };

            // Add folder if provided
            if (folder) {
                uploadOptions.folder = folder;
            }

            // Upload using stream
            return new Promise((resolve, reject) => {
                const uploadStream = cloudinary.uploader.upload_stream(
                    uploadOptions,
                    (error, result) => {
                        if (error) {
                            return reject(error);
                        }
                        if (result?.secure_url) {
                            resolve(result.secure_url);
                        } else {
                            reject(new Error('Failed to get upload URL'));
                        }
                    }
                );

                // Write buffer to stream
                uploadStream.end(fileBuffer);
            });
        } catch (error: any) {
            console.error('Error uploading file to Cloudinary:', error.message);
            throw error;
        }
    }

    /**
     * Upload profile image
     */
    static async uploadProfileImage(
        fileBuffer: Buffer,
        fileName: string,
        mimeType: string,
        userId: string
    ): Promise<string> {
        return this.uploadFile(
            fileBuffer,
            fileName,
            mimeType,
            `profiles/${userId}`
        );
    }

    /**
     * Upload banner image
     */
    static async uploadBannerImage(
        fileBuffer: Buffer,
        fileName: string,
        mimeType: string,
        userId: string
    ): Promise<string> {
        return this.uploadFile(
            fileBuffer,
            fileName,
            mimeType,
            `banners/${userId}`
        );
    }

    /**
     * Upload project image
     */
    static async uploadProjectImage(
        fileBuffer: Buffer,
        fileName: string,
        mimeType: string,
        userId: string,
        projectId: string
    ): Promise<string> {
        return this.uploadFile(
            fileBuffer,
            fileName,
            mimeType,
            `projects/${userId}/${projectId}`
        );
    }

    /**
     * Delete an image from Cloudinary by URL
     */
    static async deleteImageByUrl(imageUrl: string): Promise<void> {
        if (!cloudinary.config().cloud_name) {
            throw new Error('Cloudinary not configured');
        }

        try {
            // Extract public_id from URL
            const match = imageUrl.match(/\/([^/]+)\/v\d+\/(.+?)(?:\.|$)/);
            if (!match) {
                throw new Error('Invalid Cloudinary URL');
            }

            const publicId = match[2];
            await cloudinary.uploader.destroy(publicId);
        } catch (error: any) {
            console.error('Error deleting image from Cloudinary:', error.message);
            throw error;
        }
    }
}
