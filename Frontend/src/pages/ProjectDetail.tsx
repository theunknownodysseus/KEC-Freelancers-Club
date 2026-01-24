import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, Users, Layers, ExternalLink } from 'lucide-react';
import Button from '../components/ui/Button';
import MarkdownRenderer from '../components/MarkdownRenderer';
import apiService from '../services/api.service';

const ProjectDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [project, setProject] = React.useState<any>(null);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState('');

    React.useEffect(() => {
        const fetchProject = async () => {
            if (!id) return;
            try {
                const data = await apiService.getProjectById(id);
                setProject(data);
            } catch (err) {
                console.error('Failed to fetch project:', err);
                setError('Project not found');
            } finally {
                setLoading(false);
            }
        };

        fetchProject();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!project || error) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center text-center px-4">
                <h2 className="text-3xl font-bold dark:text-white mb-4">Project Not Found</h2>
                <Link to="/works">
                    <Button>Back to Works</Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto space-y-16 pb-20">
            {/* Navigation */}
            <Link to="/works" className="inline-flex items-center text-sm font-medium text-zinc-500 hover:text-emerald-500 transition-colors gap-2 group">
                <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Works
            </Link>

            {/* Header & Hero */}
            <header className="space-y-8">
                <div className="space-y-4 max-w-3xl">
                    <span className="text-emerald-500 font-bold tracking-wider uppercase text-xs border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 rounded-full">{project.category}</span>
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-zinc-900 dark:text-white leading-tight">{project.title}</h1>
                    <p className="text-xl text-zinc-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
                        A strategic redesign focused on performance, accessibility, and user engagement for a leading retail brand.
                    </p>
                </div>

                {/* Hero Image */}
                <div className="w-full aspect-video rounded-[32px] bg-zinc-100 dark:bg-zinc-800 overflow-hidden relative border border-zinc-200 dark:border-zinc-800">
                    <div className="absolute inset-0 flex items-center justify-center text-zinc-300 dark:text-zinc-700 text-2xl font-semibold">Hero Image Placeholder</div>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24">
                {/* Main Content */}
                <div className="lg:col-span-8 space-y-12">
                    {/* README Section - Rendered from Markdown */}
                    {project.readme && (
                        <section className="space-y-4 prose-lg max-w-none">
                            <MarkdownRenderer content={project.readme} />
                        </section>
                    )}

                    {/* Gallery Section */}
                    {project.galleryImages && project.galleryImages.length > 0 && (
                        <section className="space-y-6">
                            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">Project Gallery</h2>
                            <div className="grid grid-cols-1 gap-6">
                                {project.galleryImages.map((image: string, idx: number) => (
                                    <div key={idx} className="aspect-video rounded-3xl bg-zinc-100 dark:bg-zinc-800 overflow-hidden border border-zinc-200 dark:border-zinc-800">
                                        <img src={image} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                                    </div>
                                ))}
                                {project.galleryImages.length === 2 && (
                                    <div className="grid grid-cols-2 gap-6">
                                        {project.galleryImages.slice(0, 2).map((image: string, idx: number) => (
                                            <div key={idx} className="aspect-square rounded-3xl bg-zinc-100 dark:bg-zinc-800 overflow-hidden border border-zinc-200 dark:border-zinc-800">
                                                <img src={image} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </section>
                    )}
                </div>

                {/* Sidebar */}
                <div className="lg:col-span-4 space-y-10">
                    <div className="p-8 bg-zinc-50 dark:bg-zinc-900 rounded-[32px] border border-zinc-200 dark:border-zinc-800 space-y-8 sticky top-24">
                        <Button className="w-full justify-between group">
                            Visit Live Site <ExternalLink size={18} className="group-hover:translate-x-1 transition-transform" />
                        </Button>

                        <div className="space-y-1">
                            <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2"><Users size={16} /> Client</h3>
                            <p className="text-zinc-500 dark:text-zinc-400">{project.client}</p>
                        </div>

                        <div className="space-y-1">
                            <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2"><Calendar size={16} /> Year</h3>
                            <p className="text-zinc-500 dark:text-zinc-400">{project.year}</p>
                        </div>

                        <div className="space-y-3">
                            <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2"><Layers size={16} /> Tech Stack</h3>
                            <div className="flex flex-wrap gap-2">
                                {project.techStack?.length > 0 ? (
                                    project.techStack.map((tech: string) => (
                                        <span key={tech} className="px-3 py-1 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                                            {tech}
                                        </span>
                                    ))
                                ) : (
                                    <span className="text-xs text-zinc-500 italic">No tech stack listed</span>
                                )}
                            </div>
                        </div>

                        {project.user && (
                            <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800">
                                <h3 className="text-sm font-bold text-zinc-900 dark:text-white mb-4">Lead Member</h3>
                                <Link to={`/members/${project.userId}`} className="flex items-center gap-3 group/member">
                                    <div className="w-10 h-10 rounded-full bg-zinc-300 dark:bg-zinc-700 border-2 border-white dark:border-zinc-900 overflow-hidden">
                                        {project.user.profileImage ? (
                                            <img src={project.user.profileImage} alt={project.user.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-[10px] font-bold">{project.user.name.charAt(0)}</div>
                                        )}
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-zinc-900 dark:text-white group-hover/member:text-emerald-500 transition-colors">{project.user.name}</p>
                                        <p className="text-[10px] text-zinc-500 dark:text-zinc-400">{project.user.tagline}</p>
                                    </div>
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Bottom CTA */}
            <section className="bg-emerald-500 dark:bg-emerald-500/10 border border-transparent dark:border-emerald-500/20 rounded-[32px] p-12 text-center space-y-6">
                <h2 className="text-3xl font-bold text-white dark:text-emerald-400 max-w-xl mx-auto">Ready to build something similar?</h2>
                <p className="text-emerald-100 dark:text-emerald-200/70 max-w-lg mx-auto">Our students are ready to bring your vision to life.</p>
                <Link to="/hire" className="inline-block">
                    <button className="px-8 py-3 bg-white text-emerald-600 font-bold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all">
                        Hire This Team
                    </button>
                </Link>
            </section>
        </div>
    );
};

export default ProjectDetail;
