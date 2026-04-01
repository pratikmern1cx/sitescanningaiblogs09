import React, { useState, useEffect } from 'react';
import { fetchBlogsBySite } from '../services/blogGenerator';
import type { GeneratedBlog, Site } from '../services/blogGenerator';
import { ArrowLeft, Activity } from 'lucide-react';
import BlogPreview from './BlogPreview';
import BlogCard from './BlogCard';

interface SiteDetailProps {
    site: Site;
    onBack: () => void;
}

const SiteDetail: React.FC<SiteDetailProps> = ({ site, onBack }) => {
    const [blogs, setBlogs] = useState<GeneratedBlog[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedBlog, setSelectedBlog] = useState<GeneratedBlog | null>(null);

    useEffect(() => {
        const loadBlogs = async () => {
            const data = await fetchBlogsBySite(site.id);
            setBlogs(data);
            setLoading(false);
        };
        loadBlogs();
    }, [site.id]);

    return (
        <div className="animate-fade-in">
            {selectedBlog && (
                <BlogPreview 
                    blog={selectedBlog} 
                    onClose={() => setSelectedBlog(null)} 
                />
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem', flexWrap: 'wrap', gap: '1.5rem' }}>
                <div style={{ flex: '1 1 auto', minWidth: '250px' }}>
                    <button onClick={onBack} className="btn-secondary btn" style={{ marginBottom: '1.5rem' }}>
                        <ArrowLeft size={18} /> Back to Dashboard
                    </button>
                    <h2 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{new URL(site.url).hostname}</h2>
                    <p style={{ wordBreak: 'break-all' }}>{site.url}</p>
                </div>
                
                <div className="glass-panel" style={{ padding: '1rem 2rem', textAlign: 'right', flex: '0 0 auto' }}>
                    <p style={{ margin: 0, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Auto-Sync Status</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 10px #10b981' }}></div>
                        <span style={{ fontWeight: 700, color: '#10b981' }}>CONNECTED</span>
                    </div>
                </div>
            </div>

            {loading ? (
                <div>Loading content...</div>
            ) : blogs.length === 0 ? (
                <div className="glass-panel" style={{ textAlign: 'center', padding: '4rem' }}>
                    <Activity size={48} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
                    <h3>No blogs generated for this site yet</h3>
                    <p>Blogs will appear here automatically based on your schedule.</p>
                </div>
            ) : (
                <div className="grid-cards">
                    {blogs.map((blog) => (
                        <BlogCard 
                            key={blog.id} 
                            blog={blog} 
                            onClick={setSelectedBlog} 
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default SiteDetail;
