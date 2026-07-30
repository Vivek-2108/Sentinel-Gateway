const mongoose = require("mongoose");

const apiKeySchema = new mongoose.Schema({
    key: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    role: { type: String, default: "user" },
    rateLimit: { type: Number, default: 100 },
    enabled: { type: Boolean, default: true }
}, {
    timestamps: true
});

module.exports = mongoose.model("ApiKey", apiKeySchema);
