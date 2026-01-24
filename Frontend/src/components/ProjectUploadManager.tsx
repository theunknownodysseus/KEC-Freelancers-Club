import React from 'react';
import { Upload, X, FileText, Image as ImageIcon } from 'lucide-react';
import apiService from '../services/api.service';

interface ProjectUploadManagerProps {
    projectId: string;
    onReadmeUploaded?: (content: string) => void;
    onGalleryImageUploaded?: (url: string) => void;
}

const ProjectUploadManager: React.FC<ProjectUploadManagerProps> = ({
    projectId,
    onReadmeUploaded,
    onGalleryImageUploaded,
}) => {
    const [loading, setLoading] = React.useState(false);
    const [readmeContent, setReadmeContent] = React.useState('');
    const [galleryImages, setGalleryImages] = React.useState<string[]>([]);
    const [error, setError] = React.useState('');
    const [success, setSuccess] = React.useState('');

    const handleReadmeUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        if (!file.name.endsWith('.md')) {
            setError('Only markdown (.md) files are allowed');
            return;
        }

        setLoading(true);
        setError('');
        try {
            const content = await apiService.uploadProjectReadme(file, projectId);
            setReadmeContent(content);
            setSuccess('README uploaded successfully!');
            onReadmeUploaded?.(content);
            setTimeout(() => setSuccess(''), 3000);
        } catch (err: any) {
            setError(err.message || 'Failed to upload README');
        } finally {
            setLoading(false);
        }
    };

    const handleGalleryUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (!files || files.length === 0) return;

        setLoading(true);
        setError('');

        try {
            const urls: string[] = [];
            for (const file of files) {
                const url = await apiService.uploadGalleryImage(file, projectId);
                urls.push(url);
            }
            setGalleryImages([...galleryImages, ...urls]);
            setSuccess(`${urls.length} image(s) uploaded successfully!`);
            urls.forEach(url => onGalleryImageUploaded?.(url));
            setTimeout(() => setSuccess(''), 3000);
        } catch (err: any) {
            setError(err.message || 'Failed to upload gallery images');
        } finally {
            setLoading(false);
        }
    };

    const removeGalleryImage = (index: number) => {
        const newImages = galleryImages.filter((_, i) => i !== index);
        setGalleryImages(newImages);
    };

    return (
        <div className="space-y-8">
            {/* README Upload */}
            <div className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-3">
                    <FileText className="text-emerald-500" size={24} />
                    <div>
                        <h3 className="font-bold text-zinc-900 dark:text-white">Project README</h3>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">Markdown file for detailed project description</p>
                    </div>
                </div>

                {readmeContent ? (
                    <div className="space-y-3">
                        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                            <p className="text-xs text-emerald-600 dark:text-emerald-400">✓ README uploaded ({Math.round(readmeContent.length / 1024)} KB)</p>
                        </div>
                        <button
                            onClick={() => setReadmeContent('')}
                            className="text-xs text-red-500 hover:text-red-600 font-semibold"
                        >
                            Remove README
                        </button>
                    </div>
                ) : (
                    <label className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-lg cursor-pointer hover:border-emerald-500 hover:bg-emerald-500/5 transition-colors">
                        <Upload size={24} className="text-zinc-400 dark:text-zinc-600 mb-2" />
                        <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">Click to upload README</span>
                        <span className="text-[10px] text-zinc-500 dark:text-zinc-500 mt-1">Only .md files (max 2MB)</span>
                        <input
                            type="file"
                            accept=".md,text/markdown,text/plain"
                            onChange={handleReadmeUpload}
                            disabled={loading}
                            className="hidden"
                        />
                    </label>
                )}
            </div>

            {/* Gallery Upload */}
            <div className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-3">
                    <ImageIcon className="text-emerald-500" size={24} />
                    <div>
                        <h3 className="font-bold text-zinc-900 dark:text-white">Project Gallery</h3>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">Upload multiple images to showcase your work</p>
                    </div>
                </div>

                {galleryImages.length > 0 && (
                    <div className="grid grid-cols-2 gap-3">
                        {galleryImages.map((image, idx) => (
                            <div key={idx} className="relative aspect-square rounded-lg overflow-hidden group">
                                <img src={image} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                                <button
                                    onClick={() => removeGalleryImage(idx)}
                                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                <label className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-lg cursor-pointer hover:border-emerald-500 hover:bg-emerald-500/5 transition-colors">
                    <Upload size={24} className="text-zinc-400 dark:text-zinc-600 mb-2" />
                    <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">Click to add images</span>
                    <span className="text-[10px] text-zinc-500 dark:text-zinc-500 mt-1">{galleryImages.length} images uploaded</span>
                    <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleGalleryUpload}
                        disabled={loading}
                        className="hidden"
                    />
                </label>
            </div>

            {/* Messages */}
            {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
                    <p className="text-xs text-red-600 dark:text-red-400 font-semibold">{error}</p>
                </div>
            )}
            {success && (
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">{success}</p>
                </div>
            )}
        </div>
    );
};

export default ProjectUploadManager;
