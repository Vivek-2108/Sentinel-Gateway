import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import OverviewTab from './components/OverviewTab';
import ThreatShieldTab from './components/ThreatShieldTab';
import ServiceRegistryTab from './components/ServiceRegistryTab';
import ApiKeysTab from './components/ApiKeysTab';
import RequestLogsTab from './components/RequestLogsTab';

const API_BASE = 'http://localhost:3000/api/v1';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [dashboardSummary, setDashboardSummary] = useState(null);
  const [apiKeys, setApiKeys] = useState([]);
  const [logs, setLogs] = useState([]);

  // Fetch Summary Data
  const fetchSummary = async () => {
    try {
      const res = await fetch(`${API_BASE}/admin/dashboard-summary`);
      if (!res.ok) return;
      const data = await res.json();
      if (data.success) {
        setDashboardSummary(data);
      }
    } catch (err) {
      console.warn('Dashboard fetch error:', err.message);
    }
  };

  // Fetch API Keys
  const fetchKeys = async () => {
    try {
      const res = await fetch(`${API_BASE}/admin/apikeys`);
      const data = await res.json();
      if (data.success) setApiKeys(data.keys || []);
    } catch (err) {
      console.warn('Keys fetch error:', err.message);
    }
  };

  // Fetch Logs
  const fetchLogs = async () => {
    try {
      const res = await fetch(`${API_BASE}/admin/analytics?limit=100`);
      const data = await res.json();
      if (data.success) setLogs(data.logs || []);
    } catch (err) {
      console.warn('Logs fetch error:', err.message);
    }
  };

  useEffect(() => {
    fetchSummary();
    const interval = setInterval(fetchSummary, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (activeTab === 'apikeys') fetchKeys();
    if (activeTab === 'logs') fetchLogs();
  }, [activeTab]);

  // LB update
  const handleUpdateLb = async (serviceKey, strategy) => {
    try {
      await fetch(`${API_BASE}/admin/services/${serviceKey}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ loadBalanceStrategy: strategy })
      });
      fetchSummary();
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Service
  const handleDeleteService = async (serviceKey) => {
    if (!window.confirm(`Delete service ${serviceKey}?`)) return;
    try {
      await fetch(`${API_BASE}/admin/services/${serviceKey}`, { method: 'DELETE' });
      fetchSummary();
    } catch (err) {
      console.error(err);
    }
  };

  // Register New Service
  const handleAddService = async (serviceData) => {
    try {
      const res = await fetch(`${API_BASE}/admin/services`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(serviceData)
      });
      const data = await res.json();
      if (data.success) fetchSummary();
      else alert(data.message);
    } catch (err) {
      alert('Failed to register service');
    }
  };

  // Generate Key
  const handleGenerateKey = async () => {
    const name = window.prompt('Enter Key Description (e.g., Mobile App):');
    if (!name) return;
    try {
      const res = await fetch(`${API_BASE}/admin/apikeys`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, role: 'user', rateLimit: 100 })
      });
      const data = await res.json();
      if (data.success) {
        alert(`API Key Generated!\n\nKey: ${data.apiKey.key}\nKeep this safe.`);
        fetchKeys();
      }
    } catch (err) {
      alert('Failed to generate key');
    }
  };

  // Revoke Key
  const handleRevokeKey = async (id) => {
    if (!window.confirm('Revoke this key?')) return;
    try {
      await fetch(`${API_BASE}/admin/apikeys/${id}`, { method: 'DELETE' });
      fetchKeys();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="app-container">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="main-wrapper">
        <Header
          activeTab={activeTab}
          onRefresh={fetchSummary}
          onSimulate={() => setActiveTab('security')}
        />

        {activeTab === 'overview' && <OverviewTab summary={dashboardSummary} />}
        {activeTab === 'security' && (
          <ThreatShieldTab
            events={dashboardSummary?.recentEvents || []}
            onSimulateSuccess={fetchSummary}
          />
        )}
        {activeTab === 'services' && (
          <ServiceRegistryTab
            services={dashboardSummary?.services?.list || []}
            onUpdateLb={handleUpdateLb}
            onDeleteService={handleDeleteService}
            onAddService={handleAddService}
          />
        )}
        {activeTab === 'apikeys' && (
          <ApiKeysTab keys={apiKeys} onGenerateKey={handleGenerateKey} onRevokeKey={handleRevokeKey} />
        )}
        {activeTab === 'logs' && <RequestLogsTab logs={logs} onRefreshLogs={fetchLogs} />}
      </div>
    </div>
  );
}
