import React, { useState } from 'react';
import { Sparkles, Globe, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { fetchWebsiteContent } from '../services/scraper';
import { generateBlogFromContent, registerSite } from '../services/blogGenerator';
import { showToast } from '../hooks/useToast';

const steps = [
    'Registering site...',
    'Scanning website content...',
    'Generating blog with AI...',
    'Creating AI images...',
    'Saving to database...',
];

const NewBlogForm: React.FC = () => {
    const [url, setUrl] = useState('');
    const [scheduleInterval, setScheduleInterval] = useState(24);
    const [loading, setLoading] = useState(false);
    const [stepIndex, setStepIndex] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!url) return;

        setLoading(true);
        setError(null);
        setSuccess(false);
        setStepIndex(0);

        try {
            setStepIndex(0);
            const site = await registerSite(url, scheduleInterval);
            if ('error' in site) throw new Error(site.error);

            setStepIndex(1);
            showToast('Scanning website content...', 'info', 'In Progress');
            const content = await fetchWebsiteContent(url);

            setStepIndex(2);
            showToast('AI is generating your blog post...', 'info', 'In Progress');
            const result = await generateBlogFromContent(content, url, site.id);

            if ('error' in result) throw new Error(result.error);

            setStepIndex(4);
            setSuccess(true);
            setUrl('');
            showToast('Your blog post has been created with AI images!', 'success', '🎉 Blog Created!');
        } catch (err: any) {
            const msg = err.message || 'Something went wrong';
            setError(msg);
            showToast(msg, 'error', 'Generation Failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="glass-panel animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto', width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
                <div style={{ background: 'var(--primary-glow)', padding: '12px', borderRadius: '12px', border: '1px solid rgba(139, 92, 246, 0.2)' }}>
                    <Sparkles size={24} color="var(--primary)" />
                </div>
                <div style={{ flex: '1 1 auto' }}>
                    <h2 style={{ margin: 0 }}>Generate AI Blog</h2>
                    <p style={{ margin: 0, fontSize: '0.9rem' }}>Paste a URL to generate a human-like, long-form blog post with AI images</p>
                </div>
            </div>

            <div style={{ 
                background: 'rgba(99, 102, 241, 0.05)', 
                border: '1px solid rgba(99, 102, 241, 0.15)', 
                borderRadius: '12px', 
                padding: '1rem 1.25rem', 
                marginBottom: '2rem',
                fontSize: '0.85rem',
                color: 'var(--text-muted)'
            }}>
                <strong style={{ color: 'var(--primary)', display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>✨ AI Image Generation</strong>
                Feature images and content visuals are automatically generated using Freepik AI. 
                If images don't appear, check your VITE_FREEPIK_API_KEY in the .env file.
            </div>

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label className="form-label" htmlFor="url">Website URL</label>
                    <div style={{ position: 'relative' }}>
                        <Globe
                            size={18}
                            style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
                        />
                        <input
                            id="url"
                            type="url"
                            className="form-input"
                            style={{ paddingLeft: '3rem' }}
                            placeholder="https://example.com/article"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            disabled={loading}
                            required
                        />
                    </div>
                </div>

                <div className="form-group">
                    <label className="form-label">Schedule Interval (Hours)</label>
                    <div style={{ position: 'relative' }}>
                        <input
                            type="number"
                            className="form-input"
                            value={scheduleInterval}
                            onChange={(e) => setScheduleInterval(parseInt(e.target.value))}
                            min={1}
                            max={72}
                            disabled={loading}
                        />
                        <span style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>hours</span>
                    </div>
                </div>

                <button
                    className={`btn btn-primary ${loading ? 'loading' : ''}`}
                    type="submit"
                    disabled={loading}
                    style={{ width: '100%', padding: '1rem' }}
                >
                    {loading ? (
                        <>
                            <Loader2 size={18} className="animate-spin" style={{ marginRight: '8px' }} />
                            {steps[stepIndex]}
                        </>
                    ) : (
                        'Generate Blog Now'
                    )}
                </button>
            </form>

            {/* Progress Steps */}
            {loading && (
                <div style={{ marginTop: '2rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {steps.map((step, i) => (
                            <div key={i} style={{
                                display: 'flex', alignItems: 'center', gap: '0.75rem',
                                opacity: i > stepIndex ? 0.3 : 1,
                                transition: 'opacity 0.4s',
                            }}>
                                <div style={{
                                    width: 24, height: 24, borderRadius: '50%', flexShrink: 0,
                                    background: i < stepIndex ? '#10b981' : i === stepIndex ? 'var(--primary)' : 'rgba(255,255,255,0.1)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '0.7rem', fontWeight: 800, color: 'white',
                                    boxShadow: i === stepIndex ? '0 0 12px var(--primary)' : 'none',
                                    transition: 'all 0.4s',
                                }}>
                                    {i < stepIndex ? '✓' : i + 1}
                                </div>
                                <span style={{ fontSize: '0.85rem', color: i === stepIndex ? 'var(--text-main)' : 'var(--text-muted)', fontWeight: i === stepIndex ? 600 : 400 }}>
                                    {step}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {success && !loading && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '1.5rem', color: '#10b981', background: 'rgba(16, 185, 129, 0.1)', padding: '1rem 1.5rem', borderRadius: '12px', border: '1px solid rgba(16,185,129,0.2)' }}>
                    <CheckCircle size={20} />
                    <div>
                        <div style={{ fontWeight: 700 }}>Blog Created Successfully!</div>
                        <div style={{ fontSize: '0.85rem', opacity: 0.8 }}>View it in "All Blogs" or your site's dashboard.</div>
                    </div>
                </div>
            )}

            {error && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '1.5rem', color: '#f87171', background: 'rgba(239, 68, 68, 0.1)', padding: '1rem 1.5rem', borderRadius: '12px', border: '1px solid rgba(239,68,68,0.2)' }}>
                    <AlertCircle size={20} />
                    <div>
                        <div style={{ fontWeight: 700 }}>Generation Failed</div>
                        <div style={{ fontSize: '0.85rem', opacity: 0.8 }}>{error}</div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default NewBlogForm;
