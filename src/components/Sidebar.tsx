import React from 'react';
import { LayoutDashboard, FilePlus, Settings, LogOut, Search } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const navItems = [
    { id: 'dashboard', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
    { id: 'generate', icon: <FilePlus size={20} />, label: 'Add Site' },
    { id: 'history', icon: <Search size={20} />, label: 'All Blogs' },
    { id: 'settings', icon: <Settings size={20} />, label: 'Settings' },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div style={{ background: 'var(--primary)', padding: '6px', borderRadius: '8px' }}>
          <LayoutDashboard size={24} color="white" />
        </div>
        <span>AI Blogger</span>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <div
            key={item.id}
            className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => setActiveTab(item.id)}
          >
            {item.icon}
            {item.label}
          </div>
        ))}
      </nav>

      <div style={{ marginTop: 'auto', padding: '1rem' }}>
        <div className="nav-item">
          <LogOut size={20} />
          Logout
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
