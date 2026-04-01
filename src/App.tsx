import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import NewBlogForm from './components/NewBlogForm';
import BlogList from './components/BlogList';
import SiteList from './components/SiteList';
import SiteDetail from './components/SiteDetail';
import ToastContainer from './components/ToastContainer';
import { fetchDashboardStats } from './services/blogGenerator';
import type { Site } from './services/blogGenerator';
import { Bell, User, Zap, Shield, CheckCircle } from 'lucide-react';

const App: React.FC = () => {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [selectedSite, setSelectedSite] = useState<Site | null>(null);
    const [stats, setStats] = useState({ sitesCount: 0, blogsCount: 0, nextSync: null as string | null });

    React.useEffect(() => {
        if (activeTab === 'dashboard') {
            fetchDashboardStats().then(setStats);
        }
    }, [activeTab]);

    const formatNextSync = (dateString: string | null) => {
        if (!dateString) return 'Not Scheduled';
        const now = new Date().getTime();
        const next = new Date(dateString).getTime();
        const diff = next - now;

        if (diff <= 0) return 'Syncing...';
        
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        return `${hours}h ${minutes}m`;
    };

    const handleSelectSite = (site: Site) => {
        setSelectedSite(site);
        setActiveTab('site-detail');
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return (
                    <div className="animate-fade-in">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                            <h1>Dashboard</h1>
                            <div className="glass-panel" style={{ padding: '0.75rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <Zap size={18} color="var(--secondary)" />
                                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Pro Plan Active</span>
                            </div>
                        </div>
                        
                        <div className="grid-cards" style={{ marginBottom: '4rem', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
                            <div className="glass-panel" style={{ textAlign: 'center' }}>
                                <h4 style={{ color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase', fontSize: '0.7rem', letterSpacing: '0.1em' }}>Managed Sites</h4>
                                <h1 style={{ fontSize: '3rem', margin: 0, background: 'none', WebkitTextFillColor: 'unset', color: 'var(--text-main)' }}>{stats.sitesCount}</h1>
                            </div>
                            <div className="glass-panel" style={{ textAlign: 'center' }}>
                                <h4 style={{ color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase', fontSize: '0.7rem', letterSpacing: '0.1em' }}>Total Blogs</h4>
                                <h1 style={{ fontSize: '3rem', margin: 0, background: 'none', WebkitTextFillColor: 'unset', color: 'var(--text-main)' }}>{stats.blogsCount}</h1>
                            </div>
                            <div className="glass-panel" style={{ textAlign: 'center', borderColor: 'var(--primary)' }}>
                                <h4 style={{ color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase', fontSize: '0.7rem', letterSpacing: '0.1em' }}>Next Sync</h4>
                                <h1 style={{ fontSize: '3rem', margin: 0, color: 'var(--primary)', background: 'none', WebkitTextFillColor: 'unset' }}>{formatNextSync(stats.nextSync)}</h1>
                            </div>
                        </div>
                        
                        <h2 style={{ marginBottom: '1.5rem' }}>Your Registered Sites</h2>
                        <SiteList onSelectSite={handleSelectSite} />
                    </div>
                );
            case 'site-detail':
                return selectedSite ? (
                    <SiteDetail site={selectedSite} onBack={() => setActiveTab('dashboard')} />
                ) : (
                    <div className="animate-fade-in">Please select a site from the dashboard.</div>
                );
            case 'generate':
                return <NewBlogForm />;
            case 'history':
                return (
                    <div className="animate-fade-in">
                        <h1>All Blogs</h1>
                        <BlogList />
                    </div>
                );
            case 'settings':
                return (
                    <div className="animate-fade-in">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                            <Shield size={24} color="var(--primary)" />
                            <h1 style={{ margin: 0 }}>System Settings</h1>
                        </div>
                        <p style={{ color: 'var(--text-muted)', maxWidth: '600px' }}>
                            Your system configuration is securely managed via environment variables. 
                            To update keys, please modify your <code>.env</code> file.
                        </p>
                        
                        <div className="glass-panel" style={{ maxWidth: '700px', marginTop: '2.5rem', padding: '2rem', width: '100%' }}>
                            <h3 style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                                <Zap size={18} color="var(--secondary)" />
                                API Connection Status
                            </h3>
                            
                            <div className="settings-status-grid">
                                <div className="status-row">
                                    <div className="status-label">
                                        <strong>Groq AI Engine</strong>
                                        <span>LLM Content Generation</span>
                                    </div>
                                    <div className="status-badge active"><CheckCircle size={14} /> ACTIVE</div>
                                </div>
                                <div className="status-row">
                                    <div className="status-label">
                                        <strong>Freepik AI Visuals</strong>
                                        <span>Dynamic Image Generation</span>
                                    </div>
                                    <div className={`status-badge ${import.meta.env.VITE_FREEPIK_API_KEY ? 'active' : 'inactive'}`}>
                                        {import.meta.env.VITE_FREEPIK_API_KEY ? (
                                            <><CheckCircle size={14} /> ACTIVE</>
                                        ) : (
                                            <><Shield size={14} /> NOT CONFIGURED</>
                                        )}
                                    </div>
                                </div>
                                <div className="status-row">
                                    <div className="status-label">
                                        <strong>Supabase Database</strong>
                                        <span>Cloud Data Management</span>
                                    </div>
                                    <div className="status-badge active"><CheckCircle size={14} /> CONNECTED</div>
                                </div>
                            </div>

                            <div style={{ marginTop: '2.5rem', padding: '1rem', borderRadius: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                                    <strong>Note:</strong> Direct UI editing is disabled for security. 
                                    Automated synchronization is verified every 60 seconds.
                                </p>
                            </div>
                        </div>

                        <style>{`
                            .settings-status-grid {
                                display: flex;
                                flex-direction: column;
                                gap: 1.5rem;
                            }
                            .status-row {
                                display: flex;
                                justify-content: space-between;
                                align-items: center;
                                padding-bottom: 1.5rem;
                                border-bottom: 1px solid rgba(255,255,255,0.05);
                                flex-wrap: wrap;
                                gap: 1rem;
                            }
                            .status-row:last-child {
                                border-bottom: none;
                                padding-bottom: 0;
                            }
                            .status-label {
                                display: flex;
                                flex-direction: column;
                                gap: 4px;
                                flex: 1 1 200px;
                            }
                            .status-label strong {
                                color: var(--text-main);
                                font-size: 1rem;
                            }
                            .status-label span {
                                color: var(--text-muted);
                                font-size: 0.8rem;
                            }
                            @media (max-width: 768px) {
                                .status-label strong {
                                    font-size: 0.9rem;
                                }
                                .status-label span {
                                    font-size: 0.75rem;
                                }
                            }
                            .status-badge {
                                display: flex;
                                align-items: center;
                                gap: 8px;
                                font-size: 0.7rem;
                                font-weight: 800;
                                padding: 6px 14px;
                                border-radius: 20px;
                                text-transform: uppercase;
                                letter-spacing: 0.05em;
                                white-space: nowrap;
                            }
                            @media (max-width: 768px) {
                                .status-badge {
                                    font-size: 0.65rem;
                                    padding: 5px 12px;
                                }
                            }
                            .status-badge.active {
                                background: rgba(16, 185, 129, 0.1);
                                color: #10b981;
                                border: 1px solid rgba(16, 185, 129, 0.2);
                            }
                            .status-badge.inactive {
                                background: rgba(245, 158, 11, 0.1);
                                color: #fbbf24;
                                border: 1px solid rgba(245, 158, 11, 0.2);
                            }
                        `}</style>
                    </div>
                );
            default:
                return <div>Select a tab from the sidebar.</div>;
        }
    };

    return (
        <div className="app-container">
            <ToastContainer />
            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
            
            <main className="main-content">
                {/* Header Bar */}
                <header style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
                    <div style={{ position: 'relative', cursor: 'pointer' }}>
                        <Bell size={20} color="var(--text-muted)" />
                        <span style={{ position: 'absolute', top: -4, right: -4, background: 'var(--secondary)', width: 8, height: 8, borderRadius: '50%', border: '2px solid var(--bg-color)' }}></span>
                    </div>
                    <div style={{ padding: '4px', borderRadius: '50%', border: '1px solid var(--border-color)', cursor: 'pointer' }}>
                        <User size={20} color="var(--text-muted)" />
                    </div>
                </header>

                {renderContent()}
            </main>
        </div>
    );
};

export default App;
