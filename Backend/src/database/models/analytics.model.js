const mongoose = require("mongoose");

const analyticsSchema = new mongoose.Schema({
    requestId: { type: String, required: true, index: true },
    timestamp: { type: Date, default: Date.now, index: true },
    method: { type: String, required: true },
    path: { type: String, required: true },
    statusCode: { type: Number, required: true },
    responseTimeMs: { type: Number, required: true },
    clientIp: { type: String, default: "127.0.0.1" },
    user: {
        id: { type: String, default: null },
        role: { type: String, default: "guest" },
        authType: { type: String, default: "none" }
    },
    service: { type: String, default: "unknown" },
    targetUrl: { type: String, default: "" },
    requestBytes: { type: Number, default: 0 },
    responseBytes: { type: Number, default: 0 },
    threatScore: { type: Number, default: 0 }
}, {
    timestamps: true
});

module.exports = mongoose.model("Analytics", analyticsSchema);
