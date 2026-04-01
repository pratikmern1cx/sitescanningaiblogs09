import React, { useEffect, useState } from 'react';
import { Globe, Clock, Layout, ArrowRight, Activity } from 'lucide-react';
import { fetchSites } from '../services/blogGenerator';
import type { Site } from '../services/blogGenerator';

interface SiteListProps {
    onSelectSite: (site: Site) => void;
}

const SiteList: React.FC<SiteListProps> = ({ onSelectSite }) => {
    const [sites, setSites] = useState<Site[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadSites = async () => {
            const data = await fetchSites();
            setSites(data);
            setLoading(false);
        };
        loadSites();
    }, []);

    if (loading) return <div className="animate-fade-in">Loading sites...</div>;

    if (sites.length === 0) {
        return (
            <div className="glass-panel animate-fade-in" style={{ textAlign: 'center', padding: '4rem' }}>
                <Activity size={48} color="var(--text-muted)" style={{ marginBottom: '1.5rem' }} />
                <h3>No sites registered yet</h3>
                <p>Add your first website to start generating automated blogs.</p>
            </div>
        );
    }

    return (
        <div className="animate-fade-in">
            <div className="grid-cards">
                {sites.map((site) => (
                    <div 
                        key={site.id} 
                        className="glass-panel site-card" 
                        onClick={() => onSelectSite(site)}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                            <div style={{ background: 'var(--primary-glow)', padding: '12px', borderRadius: '12px', border: '1px solid rgba(139, 92, 246, 0.2)' }}>
                                <Globe size={22} color="var(--primary)" />
                            </div>
                            <span className={`badge ${site.status === 'active' ? 'badge-success' : 'badge-error'}`}>
                                {site.status.toUpperCase()}
                            </span>
                        </div>
                        
                        <h3 style={{ marginBottom: '0.5rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '1.1rem' }}>
                            {new URL(site.url).hostname}
                        </h3>
                        <p style={{ fontSize: '0.85rem', marginBottom: '1.5rem', wordBreak: 'break-all' }}>{site.url}</p>
                        
                        <div style={{ display: 'flex', gap: '1.5rem', marginTop: 'auto', flexWrap: 'wrap' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Clock size={14} color="var(--text-muted)" />
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Every {site.schedule_interval}h</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Layout size={14} color="var(--text-muted)" />
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Active Sync</span>
                            </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1.5rem', color: 'var(--primary)', fontWeight: 600, fontSize: '0.85rem', flexWrap: 'wrap' }}>
                            View Generated Blogs <ArrowRight size={16} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SiteList;
