import React from 'react';
import { RefreshCw, Zap } from 'lucide-react';

export default function Header({ activeTab, onRefresh, onSimulate }) {
  const titles = {
    overview: ['System Overview', 'Real-time traffic metrics, service health matrix, and operational stats.'],
    security: ['AI Threat Detection Shield', 'Heuristic risk scoring engine, automated attack blocks, and security audit logs.'],
    services: ['Service Registry & Dynamic Routing', 'Configure backend microservices and dynamic load balancing strategies.'],
    apikeys: ['API Keys & Access Control', 'Manage consumer authentication keys and rate limiting quotas.'],
    logs: ['Request Audit Trail', 'Chronological log inspection of all requests passing through Sentinel Gateway.']
  };

  const current = titles[activeTab] || titles.overview;

  return (
    <header className="top-header">
      <div className="header-title">
        <h1>{current[0]}</h1>
        <p>{current[1]}</p>
      </div>

      <div className="header-actions">
        <button onClick={onRefresh} className="btn btn-silver">
          <RefreshCw size={16} />
          <span>Refresh</span>
        </button>
        <button onClick={onSimulate} className="btn btn-accent">
          <Zap size={16} />
          <span>Simulate Attack</span>
        </button>
      </div>
    </header>
  );
}
