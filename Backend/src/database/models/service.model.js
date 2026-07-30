const mongoose = require("mongoose");

const instanceSchema = new mongoose.Schema({
    id: { type: String, required: true },
    url: { type: String, required: true },
    healthy: { type: Boolean, default: true },
    weight: { type: Number, default: 1 },
    activeConnections: { type: Number, default: 0 }
}, { _id: false });

const serviceSchema = new mongoose.Schema({
    serviceKey: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    basePath: { type: String, required: true, unique: true },
    instances: [instanceSchema],
    authentication: {
        type: String,
        enum: ["none", "jwt", "apikey", "both"],
        default: "none"
    },
    requiredRoles: [{ type: String }],
    rateLimit: { type: Number, default: 60 },
    loadBalanceStrategy: {
        type: String,
        enum: ["round-robin", "least-connections", "random", "ip-hash"],
        default: "round-robin"
    },
    threatDetectionEnabled: { type: Boolean, default: true },
    enabled: { type: Boolean, default: true }
}, {
    timestamps: true
});

module.exports = mongoose.model("Service", serviceSchema);
