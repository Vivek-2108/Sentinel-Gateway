const API_BASE = "http://localhost:3000/api/v1";

// State
let currentTab = "overview";

document.addEventListener("DOMContentLoaded", () => {
    fetchDashboardData();
    setInterval(fetchDashboardData, 5000); // Auto refresh every 5 seconds
});

function switchTab(tabId) {
    currentTab = tabId;
    document.querySelectorAll(".nav-item").forEach(el => el.classList.remove("active"));
    document.querySelectorAll(".tab-content").forEach(el => el.classList.remove("active"));

    const navBtn = document.getElementById(`nav-${tabId}`);
    const tabEl = document.getElementById(`tab-${tabId}`);

    if (navBtn) navBtn.classList.add("active");
    if (tabEl) tabEl.classList.add("active");

    const titles = {
        overview: ["System Overview", "Real-time traffic metrics, service health, and security status."],
        security: ["AI Threat Detection Shield", "Real-time attack analysis, heuristic risk scoring, and security event logs."],
        services: ["Service Registry & Load Balancing", "Manage active backend microservices and dynamic routing strategies."],
        apikeys: ["API Keys & Access Control", "Manage gateway access credentials and rate limits."],
        logs: ["Request Audit Trail", "Complete chronological request log across all registered endpoints."]
    };

    if (titles[tabId]) {
        document.getElementById("header-title").innerText = titles[tabId][0];
        document.getElementById("header-subtitle").innerText = titles[tabId][1];
    }

    if (tabId === "logs") fetchRequestLogs();
    if (tabId === "services") fetchServices();
    if (tabId === "apikeys") fetchApiKeys();
}

async function fetchDashboardData() {
    try {
        const res = await fetch(`${API_BASE}/admin/dashboard-summary`);
        if (!res.ok) return;
        const data = await res.json();
        if (!data.success) return;

        // Update Stat Cards
        const stats = data.stats;
        document.getElementById("stat-rps").innerText = stats.requestsPerSecond || "0.00";
        document.getElementById("stat-total-req").innerText = `Total: ${stats.totalRequests || 0}`;
        document.getElementById("stat-latency").innerText = `${stats.avgLatencyMs || 0} ms`;
        document.getElementById("stat-p95").innerText = `P95: ${stats.p95LatencyMs || 0} ms`;
        document.getElementById("stat-threats").innerText = stats.blockedThreats || 0;
        document.getElementById("stat-rate-blocks").innerText = `Rate Limit Blocks: ${stats.rateLimitBlocks || 0}`;

        const svcInfo = data.services;
        document.getElementById("stat-services").innerText = `${svcInfo.totalServices || 0} Active`;
        document.getElementById("stat-instances").innerText = `Healthy: ${svcInfo.healthyInstances} / ${svcInfo.totalInstances}`;

        // Render Security Events Table
        renderSecurityEvents(data.recentEvents || []);

        // Render Overview Services List
        renderOverviewServices(svcInfo.list || []);

    } catch (err) {
        console.warn("Failed to fetch dashboard summary:", err.message);
    }
}

function renderSecurityEvents(events) {
    const tbody = document.getElementById("security-events-body");
    const countBadge = document.getElementById("security-event-count");
    countBadge.innerText = `${events.length} Events`;

    if (events.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center">No threats detected yet. System secure.</td></tr>`;
        return;
    }

    tbody.innerHTML = events.map(evt => `
        <tr>
            <td>${new Date(evt.timestamp).toLocaleTimeString()}</td>
            <td><span class="badge badge-danger">${evt.eventType}</span></td>
            <td><strong style="color: #ef4444;">${evt.riskScore}%</strong></td>
            <td><code>${evt.path}</code></td>
            <td>${evt.clientIp}</td>
            <td><span class="badge badge-warning">${evt.actionTaken}</span></td>
        </tr>
    `).join("");
}

function renderOverviewServices(services) {
    const container = document.getElementById("overview-service-list");
    if (!services || services.length === 0) {
        container.innerHTML = `<p class="text-muted">No services registered.</p>`;
        return;
    }

    container.innerHTML = services.map(svc => {
        const healthyCount = (svc.instances || []).filter(i => i.healthy).length;
        const total = (svc.instances || []).length;
        const isHealthy = healthyCount > 0;
        return `
            <div style="padding: 12px; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <strong>${svc.name}</strong>
                    <div style="font-size: 12px; color: var(--text-secondary);">Path: <code>${svc.basePath}</code> | LB: ${svc.loadBalanceStrategy || 'round-robin'}</div>
                </div>
                <div>
                    <span class="badge ${isHealthy ? 'badge-success' : 'badge-danger'}">
                        ${healthyCount} / ${total} Healthy
                    </span>
                </div>
            </div>
        `;
    }).join("");
}

async function fetchServices() {
    try {
        const res = await fetch(`${API_BASE}/admin/services`);
        const data = await res.json();
        if (!data.success) return;

        const tbody = document.getElementById("services-table-body");
        tbody.innerHTML = data.services.map(svc => `
            <tr>
                <td><strong>${svc.name}</strong></td>
                <td><code>${svc.basePath}</code></td>
                <td><span class="badge badge-info">${svc.authentication || 'none'}</span></td>
                <td>${svc.rateLimit || 60} req/min</td>
                <td>
                    <select onchange="updateServiceLb('${svc.serviceKey}', this.value)" class="form-control" style="padding: 4px 8px; font-size: 12px;">
                        <option value="round-robin" ${svc.loadBalanceStrategy === 'round-robin' ? 'selected' : ''}>Round Robin</option>
                        <option value="least-connections" ${svc.loadBalanceStrategy === 'least-connections' ? 'selected' : ''}>Least Connections</option>
                        <option value="random" ${svc.loadBalanceStrategy === 'random' ? 'selected' : ''}>Random</option>
                        <option value="ip-hash" ${svc.loadBalanceStrategy === 'ip-hash' ? 'selected' : ''}>IP Hash</option>
                    </select>
                </td>
                <td>${(svc.instances || []).map(i => `<span class="badge ${i.healthy ? 'badge-success' : 'badge-danger'}">${i.url}</span>`).join(" ")}</td>
                <td>
                    <button class="btn btn-danger" style="padding: 4px 8px; font-size: 11px;" onclick="deleteService('${svc.serviceKey}')">Delete</button>
                </td>
            </tr>
        `).join("");
    } catch (err) {
        console.error("Error loading services:", err);
    }
}

async function updateServiceLb(serviceKey, strategy) {
    try {
        await fetch(`${API_BASE}/admin/services/${serviceKey}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ loadBalanceStrategy: strategy })
        });
        fetchServices();
    } catch (err) {
        console.error("Failed to update LB strategy:", err);
    }
}

async function deleteService(serviceKey) {
    if (!confirm(`Are you sure you want to remove service ${serviceKey}?`)) return;
    try {
        await fetch(`${API_BASE}/admin/services/${serviceKey}`, { method: "DELETE" });
        fetchServices();
    } catch (err) {
        console.error(err);
    }
}

async function fetchApiKeys() {
    try {
        const res = await fetch(`${API_BASE}/admin/apikeys`);
        const data = await res.json();
        if (!data.success) return;

        const tbody = document.getElementById("apikeys-table-body");
        if (!data.keys || data.keys.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" class="text-center">No API Keys created yet. Click "Generate API Key".</td></tr>`;
            return;
        }

        tbody.innerHTML = data.keys.map(k => `
            <tr>
                <td><strong>${k.name}</strong></td>
                <td><code>${k.key}</code></td>
                <td><span class="badge badge-info">${k.role}</span></td>
                <td>${k.rateLimit} req/min</td>
                <td><span class="badge ${k.enabled ? 'badge-success' : 'badge-danger'}">${k.enabled ? 'Active' : 'Disabled'}</span></td>
                <td>
                    <button class="btn btn-danger" style="padding: 4px 8px; font-size: 11px;" onclick="revokeApiKey('${k._id}')">Revoke</button>
                </td>
            </tr>
        `).join("");
    } catch (err) {
        console.error(err);
    }
}

async function generateApiKey() {
    const name = prompt("Enter API Key Name (e.g. Partner Service):");
    if (!name) return;
    try {
        const res = await fetch(`${API_BASE}/admin/apikeys`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, role: "user", rateLimit: 100 })
        });
        const data = await res.json();
        if (data.success) {
            alert(`API Key Generated!\n\nKey: ${data.apiKey.key}\nKeep this key safe.`);
            fetchApiKeys();
        }
    } catch (err) {
        alert("Failed to generate API Key");
    }
}

async function revokeApiKey(id) {
    if (!confirm("Revoke this API Key?")) return;
    try {
        await fetch(`${API_BASE}/admin/apikeys/${id}`, { method: "DELETE" });
        fetchApiKeys();
    } catch (err) {
        console.error(err);
    }
}

async function fetchRequestLogs() {
    try {
        const res = await fetch(`${API_BASE}/admin/analytics?limit=50`);
        const data = await res.json();
        if (!data.success) return;

        const tbody = document.getElementById("logs-table-body");
        if (!data.logs || data.logs.length === 0) {
            tbody.innerHTML = `<tr><td colspan="8" class="text-center">No request logs recorded yet.</td></tr>`;
            return;
        }

        tbody.innerHTML = data.logs.map(log => `
            <tr>
                <td>${new Date(log.timestamp).toLocaleTimeString()}</td>
                <td><strong>${log.method}</strong></td>
                <td><code>${log.path}</code></td>
                <td><span class="badge ${log.statusCode < 400 ? 'badge-success' : 'badge-danger'}">${log.statusCode}</span></td>
                <td>${log.responseTimeMs} ms</td>
                <td>${log.service}</td>
                <td><strong style="color: ${log.threatScore > 50 ? '#ef4444' : '#10b981'}">${log.threatScore}%</strong></td>
                <td>${log.clientIp}</td>
            </tr>
        `).join("");
    } catch (err) {
        console.error("Failed to load logs:", err);
    }
}

async function runAttackSimulation(e) {
    e.preventDefault();
    const type = document.getElementById("sim-attack-type").value;
    const path = document.getElementById("sim-target-path").value;
    const resultBox = document.getElementById("sim-result");

    let payload = {};
    if (type === "sqli") payload = { username: "admin' OR 1=1 --", password: "123" };
    else if (type === "xss") payload = { comment: "<script>alert('xss')</script>" };
    else if (type === "path_traversal") payload = { file: "../../etc/passwd" };
    else if (type === "command_injection") payload = { cmd: "; cat /etc/passwd" };
    else payload = { name: "Normal User", email: "user@example.com" };

    try {
        const res = await fetch(`http://localhost:3000${path}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const data = await res.json();
        resultBox.classList.remove("hidden");

        if (res.status === 403) {
            resultBox.className = "result-box blocked";
            resultBox.innerHTML = `
                <strong>🚫 BLOCKED BY SENTINEL AI SECURITY</strong><br>
                Status Code: HTTP 403 Forbidden<br>
                Risk Score: ${data.threatScore || 90}%<br>
                Reasons: ${(data.reasons || []).join(", ")}
            `;
        } else {
            resultBox.className = "result-box allowed";
            resultBox.innerHTML = `
                <strong>✅ REQUEST PASSED THROUGH GATEWAY</strong><br>
                Status Code: ${res.status}<br>
                Message: ${data.message || JSON.stringify(data)}
            `;
        }

        // Refresh events and metrics after attack simulation
        setTimeout(fetchDashboardData, 500);

    } catch (err) {
        resultBox.classList.remove("hidden");
        resultBox.className = "result-box blocked";
        resultBox.innerText = `Simulation Request Failed: ${err.message}`;
    }
}

function openAddServiceModal() { document.getElementById("add-service-modal").classList.remove("hidden"); }
function closeAddServiceModal() { document.getElementById("add-service-modal").classList.add("hidden"); }

async function saveNewService(e) {
    e.preventDefault();
    const serviceData = {
        serviceKey: document.getElementById("new-svc-key").value,
        name: document.getElementById("new-svc-name").value,
        basePath: document.getElementById("new-svc-path").value,
        authentication: document.getElementById("new-svc-auth").value,
        instances: [{ id: "inst-1", url: document.getElementById("new-svc-url").value, healthy: true }]
    };

    try {
        const res = await fetch(`${API_BASE}/admin/services`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(serviceData)
        });
        const data = await res.json();
        if (data.success) {
            closeAddServiceModal();
            fetchServices();
        } else {
            alert(data.message);
        }
    } catch (err) {
        alert("Failed to create service");
    }
}
