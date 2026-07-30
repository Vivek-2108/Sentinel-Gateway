import React from 'react';
import { Activity, Clock, ShieldAlert, Server } from 'lucide-react';

export default function OverviewTab({ summary }) {
  const stats = summary?.stats || {};
  const services = summary?.services?.list || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Metric Cards */}
      <div className="metrics-grid">
        <div className="card metric-card">
          <div className="metric-icon-box">
            <Activity size={22} color="#38bdf8" />
          </div>
          <div className="metric-content">
            <div className="label">Requests / Sec</div>
            <div className="value">{stats.requestsPerSecond || '0.00'}</div>
            <div className="sub">Total: {stats.totalRequests || 0}</div>
          </div>
        </div>

        <div className="card metric-card">
          <div className="metric-icon-box">
            <Clock size={22} color="#a855f7" />
          </div>
          <div className="metric-content">
            <div className="label">Avg Latency</div>
            <div className="value">{stats.avgLatencyMs || 0} ms</div>
            <div className="sub">P95: {stats.p95LatencyMs || 0} ms</div>
          </div>
        </div>

        <div className="card metric-card">
          <div className="metric-icon-box">
            <ShieldAlert size={22} color="#ef4444" />
          </div>
          <div className="metric-content">
            <div className="label">Threats Blocked</div>
            <div className="value">{stats.blockedThreats || 0}</div>
            <div className="sub">Rate Limit Blocks: {stats.rateLimitBlocks || 0}</div>
          </div>
        </div>

        <div className="card metric-card">
          <div className="metric-icon-box">
            <Server size={22} color="#10b981" />
          </div>
          <div className="metric-content">
            <div className="label">Healthy Services</div>
            <div className="value">{summary?.services?.totalServices || 0} Active</div>
            <div className="sub">
              Instances: {summary?.services?.healthyInstances || 0} / {summary?.services?.totalInstances || 0}
            </div>
          </div>
        </div>
      </div>

      {/* Overview Rows */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        <div className="card">
          <div className="card-title">
            <h3>Registered Service Health Matrix</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {services.length === 0 ? (
              <p style={{ color: 'var(--text-silver-muted)', fontSize: '14px' }}>No services loaded.</p>
            ) : (
              services.map((svc) => {
                const healthy = (svc.instances || []).filter((i) => i.healthy).length;
                const total = (svc.instances || []).length;
                return (
                  <div
                    key={svc.serviceKey}
                    style={{
                      padding: '14px 18px',
                      borderRadius: '8px',
                      background: 'rgba(255, 255, 255, 0.02)',
                      border: '1px solid var(--border-silver)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: '15px', color: 'var(--text-silver-bright)' }}>{svc.name}</strong>
                      <div style={{ fontSize: '12px', color: 'var(--text-silver-muted)', marginTop: '4px' }}>
                        Path: <code style={{ fontFamily: 'JetBrains Mono', color: 'var(--accent-blue)' }}>{svc.basePath}</code> | Auth:{' '}
                        {svc.authentication || 'none'} | LB: {svc.loadBalanceStrategy || 'round-robin'}
                      </div>
                    </div>
                    <div>
                      <span className={`badge ${healthy > 0 ? 'badge-green' : 'badge-red'}`}>
                        {healthy} / {total} Healthy
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-title">
            <h3>System Status</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-silver-muted)' }}>Uptime</span>
              <strong style={{ fontFamily: 'JetBrains Mono' }}>{stats.uptimeSeconds || 0}s</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-silver-muted)' }}>Error Rate</span>
              <strong style={{ fontFamily: 'JetBrains Mono', color: stats.errorRatePercentage > 5 ? '#ef4444' : '#10b981' }}>
                {stats.errorRatePercentage || 0}%
              </strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-silver-muted)' }}>AI Threat Shield</span>
              <span className="badge badge-blue">ACTIVE</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-silver-muted)' }}>Redis Cache</span>
              <span className="badge badge-green">ONLINE / FALLBACK</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
