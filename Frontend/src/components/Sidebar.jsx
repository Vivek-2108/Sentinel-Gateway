import React from 'react';
import { Shield, LayoutDashboard, AlertOctagon, Cpu, Key, ListFilter } from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab }) {
  const menuItems = [
    { id: 'overview', label: 'Overview & Metrics', icon: LayoutDashboard },
    { id: 'security', label: 'AI Threat Shield', icon: AlertOctagon },
    { id: 'services', label: 'Service Registry', icon: Cpu },
    { id: 'apikeys', label: 'API Keys', icon: Key },
    { id: 'logs', label: 'Request Logs', icon: ListFilter }
  ];

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Shield size={24} />
        </div>
        <div>
          <div className="brand-title">SENTINEL</div>
          <div className="brand-subtitle">AI API GATEWAY</div>
        </div>
      </div>

      <nav className="nav-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`nav-button ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="status-badge">
          <span className="status-dot"></span>
          <span>Gateway Active</span>
        </div>
        <span style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: 'var(--text-dim)' }}>
          :3000
        </span>
      </div>
    </aside>
  );
}
