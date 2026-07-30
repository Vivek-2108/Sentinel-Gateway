const mongoose = require("mongoose");

const securityEventSchema = new mongoose.Schema({
    requestId: { type: String, required: true },
    timestamp: { type: Date, default: Date.now, index: true },
    eventType: {
        type: String,
        enum: ["SQL_INJECTION", "XSS", "PATH_TRAVERSAL", "COMMAND_INJECTION", "RATE_LIMIT_EXCEEDED", "SUSPICIOUS_BOT", "ANOMALY"],
        required: true
    },
    riskScore: { type: Number, required: true },
    actionTaken: {
        type: String,
        enum: ["BLOCKED", "FLAGGED", "LOGGED"],
        required: true
    },
    clientIp: { type: String, required: true },
    path: { type: String, required: true },
    method: { type: String, required: true },
    headers: { type: Object, default: {} },
    reasons: [{ type: String }]
}, {
    timestamps: true
});

module.exports = mongoose.model("SecurityEvent", securityEventSchema);
