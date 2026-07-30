const ApiKey = require("../database/models/apikey.model");

async function apiKeyAuthentication(req, res, next) {
    // Skip if already authenticated via JWT or public path
    if (req.user) {
        return next();
    }

    const apiKeyHeader = req.headers["x-api-key"] || req.query["api_key"];
    if (!apiKeyHeader) {
        return next();
    }

    try {
        const keyDoc = await ApiKey.findOne({ key: apiKeyHeader, enabled: true });
        if (keyDoc) {
            req.user = {
                id: keyDoc._id.toString(),
                name: keyDoc.name,
                role: keyDoc.role || "user",
                authType: "apikey",
                rateLimit: keyDoc.rateLimit
            };
            return next();
        }

        return res.status(401).json({
            success: false,
            message: "Invalid or inactive API Key"
        });
    } catch (err) {
        console.error("API Key Auth Error:", err.message);
        return next();
    }
}

module.exports = apiKeyAuthentication;
