import React from 'react';
import { Calendar, Tag, ArrowRight, Sparkles } from 'lucide-react';
import type { GeneratedBlog } from '../services/blogGenerator';

interface BlogCardProps {
    blog: GeneratedBlog;
    onClick: (blog: GeneratedBlog) => void;
}

const BlogCard: React.FC<BlogCardProps> = ({ blog, onClick }) => {
    const [imageLoaded, setImageLoaded] = React.useState(false);
    const [imageError, setImageError] = React.useState(false);
    
    // Debug: Log image URL
    React.useEffect(() => {
        console.log('Blog Card - Feature Image:', blog.feature_image);
        console.log('Blog Title:', blog.title);
    }, [blog.feature_image, blog.title]);
    
    const formattedDate = new Date(blog.created_at).toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });

    const hostname = new URL(blog.source_url).hostname.replace('www.', '');

    return (
        <div className="glass-panel blog-card-premium animate-fade-in" onClick={() => onClick(blog)}>
            {/* HERO IMAGE SECTION */}
            <div className="card-image-outer">
                {blog.feature_image && !imageError ? (
                    <>
                        {!imageLoaded && (
                            <div className="card-image-placeholder image-loading" style={{ display: 'flex' }}>
                                <Tag size={32} opacity={0.3} />
                                <span>LOADING IMAGE...</span>
                            </div>
                        )}
                        <img 
                            src={blog.feature_image} 
                            alt={blog.title} 
                            className="card-image-main"
                            style={{ display: imageLoaded ? 'block' : 'none' }}
                            onLoad={() => {
                                console.log('✅ Image loaded successfully:', blog.feature_image);
                                setImageLoaded(true);
                            }}
                            onError={() => {
                                console.error('❌ Image failed to load:', blog.feature_image);
                                setImageError(true);
                                setImageLoaded(false);
                            }}
                        />
                    </>
                ) : (
                    <div className="card-image-placeholder" style={{ display: 'flex' }}>
                        <Tag size={32} opacity={0.3} />
                        <span>{blog.feature_image ? 'IMAGE FAILED' : 'NO IMAGE'}</span>
                    </div>
                )}
                <div className="card-image-overlay">
                    <span className="card-badge">{hostname}</span>
                </div>
            </div>

            <div className="card-content-main">
                <div className="card-meta-row">
                    <div className="card-date">
                        <Calendar size={12} />
                        {formattedDate}
                    </div>
                    <div className="card-status-dot">
                        <Sparkles size={12} />
                        AI Verified
                    </div>
                </div>

                <h3 className="card-title-main">{blog.title}</h3>

                <div className="card-excerpt">
                    <p>{blog.summary}</p>
                </div>

                <div className="card-footer-main">
                    <div className="card-tags-list">
                        {blog.tags?.slice(0, 2).map((tag, i) => (
                            <span key={i} className="card-mini-tag">#{tag}</span>
                        ))}
                    </div>
                    
                    <div className="card-action-link">
                        <span>Read Full</span>
                        <ArrowRight size={14} />
                    </div>
                </div>
            </div>

            <style>{`
                .blog-card-premium {
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                    min-height: 520px;
                    padding: 0 !important;
                    overflow: hidden;
                    border: 1px solid rgba(255, 255, 255, 0.05);
                    transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                    cursor: pointer;
                    background: rgba(13, 17, 23, 0.6);
                }

                @media (max-width: 768px) {
                    .blog-card-premium {
                        min-height: 450px;
                    }
                }

                .blog-card-premium:hover {
                    transform: translateY(-8px);
                    border-color: var(--primary);
                    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5), 0 0 30px rgba(139, 92, 246, 0.2);
                }

                @media (max-width: 768px) {
                    .blog-card-premium:hover {
                        transform: translateY(-4px);
                    }
                }

                .card-image-outer {
                    position: relative;
                    width: 100%;
                    height: 200px;
                    overflow: hidden;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
                    background: linear-gradient(135deg, rgba(99, 102, 241, 0.03) 0%, rgba(139, 92, 246, 0.03) 100%);
                }

                @media (max-width: 768px) {
                    .card-image-outer {
                        height: 180px;
                    }
                }

                .card-image-main {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    transition: transform 0.8s ease;
                    background: linear-gradient(135deg, rgba(99, 102, 241, 0.05) 0%, rgba(139, 92, 246, 0.05) 100%);
                }

                .blog-card-premium:hover .card-image-main {
                    transform: scale(1.1);
                }

                .card-image-placeholder {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(139, 92, 246, 0.1) 100%);
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    gap: 12px;
                    color: var(--text-muted);
                    font-size: 0.7rem;
                    letter-spacing: 0.15em;
                    font-weight: 800;
                    backdrop-filter: blur(10px);
                    border: 2px dashed rgba(139, 92, 246, 0.2);
                }

                .card-image-overlay {
                    position: absolute;
                    inset: 0;
                    background: linear-gradient(to top, rgba(15, 23, 42, 0.9) 0%, transparent 60%);
                    padding: 1.25rem;
                    display: flex;
                    align-items: flex-start;
                    pointer-events: none;
                }

                .card-badge {
                    background: var(--primary);
                    color: white;
                    font-size: 0.65rem;
                    font-weight: 800;
                    padding: 4px 10px;
                    border-radius: 4px;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                    box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
                }

                .card-content-main {
                    padding: 1.5rem;
                    display: flex;
                    flex-direction: column;
                    flex: 1;
                    gap: 1rem;
                }

                @media (max-width: 768px) {
                    .card-content-main {
                        padding: 1.25rem;
                        gap: 0.875rem;
                    }
                }

                .card-meta-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    flex-wrap: wrap;
                    gap: 0.5rem;
                }

                .card-date {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    font-size: 0.75rem;
                    color: var(--text-muted);
                    font-weight: 500;
                }

                .card-status-dot {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    font-size: 0.65rem;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                    color: var(--accent);
                    font-weight: 700;
                }

                .card-title-main {
                    font-size: 1.15rem;
                    line-height: 1.4;
                    color: var(--text-main);
                    font-weight: 700;
                    margin: 0;
                    display: -webkit-box;
                    -webkit-line-clamp: 2;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                    min-height: 3.2rem;
                }

                @media (max-width: 768px) {
                    .card-title-main {
                        font-size: 1.05rem;
                        min-height: 2.9rem;
                    }
                }

                .card-excerpt {
                    flex: 1;
                }

                .card-excerpt p {
                    font-size: 0.85rem;
                    line-height: 1.6;
                    color: #94a3b8;
                    margin: 0;
                    display: -webkit-box;
                    -webkit-line-clamp: 3;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                    min-height: 4rem;
                }

                .card-footer-main {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding-top: 1rem;
                    margin-top: 0.5rem;
                    border-top: 1px solid rgba(255, 255, 255, 0.05);
                }

                .card-tags-list {
                    display: flex;
                    gap: 8px;
                }

                .card-mini-tag {
                    font-size: 0.65rem;
                    color: var(--primary);
                    background: var(--primary-glow);
                    padding: 2px 8px;
                    border-radius: 4px;
                    font-weight: 700;
                    text-transform: uppercase;
                }

                .card-action-link {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    font-size: 0.75rem;
                    font-weight: 800;
                    color: var(--text-main);
                    transition: all 0.2s;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                }

                .blog-card-premium:hover .card-action-link {
                    color: var(--primary);
                    transform: translateX(4px);
                }
            `}</style>
        </div>
    );
};

export default BlogCard;
