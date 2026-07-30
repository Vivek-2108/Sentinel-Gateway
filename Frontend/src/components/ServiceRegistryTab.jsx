import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';

export default function ServiceRegistryTab({ services, onUpdateLb, onDeleteService, onAddService }) {
  const [showModal, setShowModal] = useState(false);
  const [newSvcKey, setNewSvcKey] = useState('');
  const [newSvcName, setNewSvcName] = useState('');
  const [newSvcPath, setNewSvcPath] = useState('');
  const [newSvcUrl, setNewSvcUrl] = useState('');
  const [newSvcAuth, setNewSvcAuth] = useState('none');

  const handleSubmit = (e) => {
    e.preventDefault();
    onAddService({
      serviceKey: newSvcKey,
      name: newSvcName,
      basePath: newSvcPath,
      authentication: newSvcAuth,
      instances: [{ id: 'inst-1', url: newSvcUrl, healthy: true }]
    });
    setShowModal(false);
    setNewSvcKey('');
    setNewSvcName('');
    setNewSvcPath('');
    setNewSvcUrl('');
  };

  return (
    <div className="card">
      <div className="card-title">
        <h3>Registered Microservices & Load Balancing</h3>
        <button onClick={() => setShowModal(true)} className="btn btn-silver">
          <Plus size={16} />
          <span>Register Service</span>
        </button>
      </div>

      <div className="table-container">
        <table className="silver-table">
          <thead>
            <tr>
              <th>Service Name</th>
              <th>Base Path</th>
              <th>Auth Requirement</th>
              <th>Rate Limit Quota</th>
              <th>LB Strategy</th>
              <th>Instances</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {services.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-silver-muted)' }}>
                  No backend services registered.
                </td>
              </tr>
            ) : (
              services.map((svc) => (
                <tr key={svc.serviceKey}>
                  <td>
                    <strong>{svc.name}</strong>
                  </td>
                  <td>
                    <code>{svc.basePath}</code>
                  </td>
                  <td>
                    <span className="badge badge-blue">{svc.authentication || 'none'}</span>
                  </td>
                  <td>{svc.rateLimit || 60} req/min</td>
                  <td>
                    <select
                      className="form-control"
                      style={{ padding: '4px 8px', fontSize: '12px', width: 'auto' }}
                      value={svc.loadBalanceStrategy || 'round-robin'}
                      onChange={(e) => onUpdateLb(svc.serviceKey, e.target.value)}
                    >
                      <option value="round-robin">Round Robin</option>
                      <option value="least-connections">Least Connections</option>
                      <option value="random">Random</option>
                      <option value="ip-hash">IP Hash</option>
                    </select>
                  </td>
                  <td>
                    {(svc.instances || []).map((i, idx) => (
                      <span key={idx} className={`badge ${i.healthy ? 'badge-green' : 'badge-red'}`} style={{ marginRight: '4px' }}>
                        {i.url}
                      </span>
                    ))}
                  </td>
                  <td>
                    <button onClick={() => onDeleteService(svc.serviceKey)} className="btn btn-danger" style={{ padding: '4px 8px' }}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div className="modal-header">
              <h3>Register New Service</h3>
              <button className="close-btn" onClick={() => setShowModal(false)}>
                &times;
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Service Key</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. inventory-service"
                  value={newSvcKey}
                  onChange={(e) => setNewSvcKey(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Service Name</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Inventory Service"
                  value={newSvcName}
                  onChange={(e) => setNewSvcName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Base Path</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. /inventory"
                  value={newSvcPath}
                  onChange={(e) => setNewSvcPath(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Instance URL</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="http://localhost:5005"
                  value={newSvcUrl}
                  onChange={(e) => setNewSvcUrl(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Auth Required</label>
                <select className="form-control" value={newSvcAuth} onChange={(e) => setNewSvcAuth(e.target.value)}>
                  <option value="none">None</option>
                  <option value="jwt">JWT</option>
                  <option value="apikey">API Key</option>
                </select>
              </div>
              <button type="submit" className="btn btn-silver btn-full" style={{ marginTop: '16px' }}>
                Register Service
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
