import React, { useState } from 'react';
import { RefreshCw, Search } from 'lucide-react';

export default function RequestLogsTab({ logs, onRefreshLogs }) {
  const [filter, setFilter] = useState('');

  const filteredLogs = (logs || []).filter(
    (l) =>
      l.path.toLowerCase().includes(filter.toLowerCase()) ||
      l.method.toLowerCase().includes(filter.toLowerCase()) ||
      (l.service && l.service.toLowerCase().includes(filter.toLowerCase()))
  );

  return (
    <div className="card">
      <div className="card-title">
        <h3>Live Request Audit Trail</h3>
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ position: 'relative' }}>
            <input
              type="text"
              className="form-control"
              placeholder="Filter logs by path/service..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              style={{ paddingLeft: '32px', width: '220px', fontSize: '13px' }}
            />
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '12px', color: 'var(--text-silver-muted)' }} />
          </div>
          <button onClick={onRefreshLogs} className="btn btn-silver">
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      <div className="table-container">
        <table className="silver-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Method</th>
              <th>Path</th>
              <th>HTTP Status</th>
              <th>Latency</th>
              <th>Target Service</th>
              <th>Threat Score</th>
              <th>Client IP</th>
            </tr>
          </thead>
          <tbody>
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', color: 'var(--text-silver-muted)' }}>
                  No request logs matched.
                </td>
              </tr>
            ) : (
              filteredLogs.map((log, idx) => (
                <tr key={log._id || idx}>
                  <td>{new Date(log.timestamp).toLocaleTimeString()}</td>
                  <td>
                    <strong style={{ fontFamily: 'JetBrains Mono' }}>{log.method}</strong>
                  </td>
                  <td>
                    <code>{log.path}</code>
                  </td>
                  <td>
                    <span className={`badge ${log.statusCode < 400 ? 'badge-green' : 'badge-red'}`}>{log.statusCode}</span>
                  </td>
                  <td>{log.responseTimeMs} ms</td>
                  <td>{log.service}</td>
                  <td>
                    <strong style={{ color: log.threatScore > 50 ? '#ef4444' : '#10b981' }}>{log.threatScore}%</strong>
                  </td>
                  <td>{log.clientIp}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
