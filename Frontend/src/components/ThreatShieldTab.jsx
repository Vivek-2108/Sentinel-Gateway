import React, { useState } from 'react';
import { Send } from 'lucide-react';

export default function ThreatShieldTab({ events, onSimulateSuccess }) {
  const [attackType, setAttackType] = useState('sqli');
  const [targetPath, setTargetPath] = useState('/users/profile');
  const [simResult, setSimResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSimulate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSimResult(null);

    let payload = {};
    if (attackType === 'sqli') payload = { username: "admin' OR 1=1 --", password: '123' };
    else if (attackType === 'xss') payload = { comment: "<script>alert('xss')</script>" };
    else if (attackType === 'path_traversal') payload = { file: '../../etc/passwd' };
    else if (attackType === 'command_injection') payload = { cmd: '; cat /etc/passwd' };
    else if (attackType === 'anomaly') payload = { rawData: "%27%20OR%201%3D1%20%23\\x27\\x20\\x4f\\x52\\x20\\x31\\x3d\\x31\\x00%3C%3E%27%22;;" };
    else payload = { name: 'Normal User', email: 'user@example.com' };

    try {
      const res = await fetch(`http://localhost:3000${targetPath}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': 'sentinel_1cf9348c8ab54f873c5ca51b7f0304b1'
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      setSimResult({ status: res.status, data });
      if (onSimulateSuccess) setTimeout(onSimulateSuccess, 500);
    } catch (err) {
      setSimResult({ status: 500, data: { message: err.message } });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
      {/* Security Events Table */}
      <div className="card">
        <div className="card-title">
          <h3>Blocked Threat Log</h3>
          <span className="badge badge-red">{events.length} Events</span>
        </div>
        <div className="table-container">
          <table className="silver-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Event Type</th>
                <th>Risk Score</th>
                <th>Target Path</th>
                <th>Client IP</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {events.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-silver-muted)' }}>
                    No malicious attacks detected yet.
                  </td>
                </tr>
              ) : (
                events.map((evt, idx) => (
                  <tr key={evt._id || idx}>
                    <td>{new Date(evt.timestamp).toLocaleTimeString()}</td>
                    <td>
                      <span className="badge badge-red">{evt.eventType}</span>
                    </td>
                    <td>
                      <strong style={{ color: '#ef4444' }}>{evt.riskScore}%</strong>
                    </td>
                    <td>
                      <code>{evt.path}</code>
                    </td>
                    <td>{evt.clientIp}</td>
                    <td>
                      <span className="badge badge-amber">{evt.actionTaken}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Simulator Card */}
      <div className="card">
        <div className="card-title">
          <h3>⚡ AI & ML Threat Simulator</h3>
        </div>
        <p style={{ fontSize: '13px', color: 'var(--text-silver-muted)', marginBottom: '18px' }}>
          Test Sentinel's ML Anomaly Classifier and Shannon Entropy engine with signature & zero-day payloads.
        </p>

        <form onSubmit={handleSimulate}>
          <div className="form-group">
            <label>Attack Vector</label>
            <select className="form-control" value={attackType} onChange={(e) => setAttackType(e.target.value)}>
              <option value="sqli">SQL Injection (' OR 1=1 --)</option>
              <option value="xss">Cross-Site Scripting (&lt;script&gt;)</option>
              <option value="path_traversal">Path Traversal (../../etc/passwd)</option>
              <option value="command_injection">Command Injection (; cat /etc/passwd)</option>
              <option value="anomaly">Zero-Day ML Anomaly (High Entropy & Obfuscation)</option>
              <option value="normal">Normal Safe Request</option>
            </select>
          </div>

          <div className="form-group">
            <label>Target Path</label>
            <input type="text" className="form-control" value={targetPath} onChange={(e) => setTargetPath(e.target.value)} />
          </div>

          <button type="submit" className="btn btn-silver btn-full" disabled={loading}>
            <Send size={16} />
            <span>{loading ? 'Analyzing...' : 'Send Payload & Classify'}</span>
          </button>
        </form>

        {simResult && (
          <div
            style={{
              marginTop: '20px',
              padding: '14px',
              borderRadius: '8px',
              fontSize: '13px',
              fontFamily: 'JetBrains Mono, monospace',
              background: simResult.status === 403 ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
              border: simResult.status === 403 ? '1px solid rgba(239, 68, 68, 0.4)' : '1px solid rgba(16, 185, 129, 0.4)',
              color: simResult.status === 403 ? '#fca5a5' : '#6ee7b7'
            }}
          >
            {simResult.status === 403 ? (
              <>
                <strong>🚫 BLOCKED BY SENTINEL AI SECURITY</strong>
                <br />
                Status: HTTP 403 Forbidden
                <br />
                Risk Score: {simResult.data.threatScore || 90}%<br />
                Reasons: {(simResult.data.reasons || []).join(', ')}
              </>
            ) : (
              <>
                <strong>✅ REQUEST PASSED THROUGH GATEWAY</strong>
                <br />
                Status: HTTP {simResult.status}
                <br />
                Message: {simResult.data.message || JSON.stringify(simResult.data)}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
