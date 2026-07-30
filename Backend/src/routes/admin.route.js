const express = require("express");
const router = express.Router();
const { serviceRegistry } = require("../router");
const ApiKey = require("../database/models/apikey.model");

// GET /api/v1/admin/services - List all services
router.get("/services", async (req, res) => {
    try {
        const services = serviceRegistry.getAllServices();
        return res.json({ success: true, services: Object.values(services) });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
});

// POST /api/v1/admin/services - Register a new service
router.post("/services", async (req, res) => {
    try {
        const serviceData = req.body;
        if (!serviceData.serviceKey || !serviceData.basePath || !serviceData.name) {
            return res.status(400).json({ success: false, message: "serviceKey, name, and basePath are required" });
        }
        const created = await serviceRegistry.registerService(serviceData);
        return res.status(201).json({ success: true, service: created });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
});

// PUT /api/v1/admin/services/:key - Update an existing service
router.put("/services/:key", async (req, res) => {
    try {
        const serviceKey = req.params.key;
        const updated = await serviceRegistry.updateService(serviceKey, req.body);
        if (!updated) {
            return res.status(404).json({ success: false, message: "Service not found" });
        }
        return res.json({ success: true, service: updated });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
});

// DELETE /api/v1/admin/services/:key - Delete service
router.delete("/services/:key", async (req, res) => {
    try {
        const serviceKey = req.params.key;
        await serviceRegistry.removeService(serviceKey);
        return res.json({ success: true, message: `Service ${serviceKey} removed` });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
});

// GET /api/v1/admin/apikeys - List API Keys
router.get("/apikeys", async (req, res) => {
    try {
        const keys = await ApiKey.find().sort({ createdAt: -1 });
        return res.json({ success: true, keys });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
});

// POST /api/v1/admin/apikeys - Create API Key
router.post("/apikeys", async (req, res) => {
    try {
        const { name, role, rateLimit } = req.body;
        const crypto = require("crypto");
        const key = "sentinel_" + crypto.randomBytes(16).toString("hex");
        const created = await ApiKey.create({ key, name: name || "Default Key", role: role || "user", rateLimit: rateLimit || 100 });
        return res.status(201).json({ success: true, apiKey: created });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
});

// DELETE /api/v1/admin/apikeys/:id - Revoke API Key
router.delete("/apikeys/:id", async (req, res) => {
    try {
        await ApiKey.findByIdAndDelete(req.params.id);
        return res.json({ success: true, message: "API key deleted successfully" });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
});

module.exports = router;
