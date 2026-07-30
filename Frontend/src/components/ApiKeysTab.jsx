import React from 'react';
import { Plus, Trash2 } from 'lucide-react';

export default function ApiKeysTab({ keys, onGenerateKey, onRevokeKey }) {
  return (
    <div className="card">
      <div className="card-title">
        <h3>API Key Credentials & Access Control</h3>
        <button onClick={onGenerateKey} className="btn btn-silver">
          <Plus size={16} />
          <span>Generate API Key</span>
        </button>
      </div>

      <div className="table-container">
        <table className="silver-table">
          <thead>
            <tr>
              <th>Key Name</th>
              <th>Secret Key</th>
              <th>Role Policy</th>
              <th>Rate Limit Quota</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {!keys || keys.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-silver-muted)' }}>
                  No API Keys generated yet.
                </td>
              </tr>
            ) : (
              keys.map((k) => (
                <tr key={k._id}>
                  <td>
                    <strong>{k.name}</strong>
                  </td>
                  <td>
                    <code style={{ fontFamily: 'JetBrains Mono', color: 'var(--accent-blue)' }}>{k.key}</code>
                  </td>
                  <td>
                    <span className="badge badge-blue">{k.role || 'user'}</span>
                  </td>
                  <td>{k.rateLimit} req/min</td>
                  <td>
                    <span className={`badge ${k.enabled ? 'badge-green' : 'badge-red'}`}>{k.enabled ? 'Active' : 'Disabled'}</span>
                  </td>
                  <td>
                    <button onClick={() => onRevokeKey(k._id)} className="btn btn-danger" style={{ padding: '4px 8px' }}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
