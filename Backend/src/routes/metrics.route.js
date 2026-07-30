const express = require("express");
const router = express.Router();
const metricsCollector = require("../monitoring/metricsCollector");
const Analytics = require("../database/models/analytics.model");
const SecurityEvent = require("../database/models/securityEvent.model");
const { serviceRegistry } = require("../router");

// GET /metrics - Prometheus format
router.get("/metrics", (req, res) => {
    if (req.headers.accept && req.headers.accept.includes("application/json")) {
        return res.json({ success: true, metrics: metricsCollector.getStats() });
    }
    res.setHeader("Content-Type", "text/plain");
    return res.send(metricsCollector.toPrometheusFormat());
});

// GET /api/v1/admin/analytics - Detailed Request Logs
router.get("/analytics", async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 100;
        const logs = await Analytics.find().sort({ timestamp: -1 }).limit(limit);
        return res.json({ success: true, logs });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
});

// GET /api/v1/admin/security-events - Threat Detections & Blocks
router.get("/security-events", async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 100;
        const events = await SecurityEvent.find().sort({ timestamp: -1 }).limit(limit);
        return res.json({ success: true, events });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
});

// GET /api/v1/admin/dashboard-summary - Aggregated status for Gateway Dashboard
router.get("/dashboard-summary", async (req, res) => {
    try {
        const services = Object.values(serviceRegistry.getAllServices());
        let totalInstances = 0;
        let healthyInstances = 0;

        services.forEach(svc => {
            if (svc.instances) {
                totalInstances += svc.instances.length;
                healthyInstances += svc.instances.filter(i => i.healthy).length;
            }
        });

        const stats = metricsCollector.getStats();
        const recentEvents = await SecurityEvent.find().sort({ timestamp: -1 }).limit(10);
        const recentLogs = await Analytics.find().sort({ timestamp: -1 }).limit(10);

        return res.json({
            success: true,
            stats,
            services: {
                totalServices: services.length,
                totalInstances,
                healthyInstances,
                list: services
            },
            recentEvents,
            recentLogs
        });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
});

module.exports = router;
