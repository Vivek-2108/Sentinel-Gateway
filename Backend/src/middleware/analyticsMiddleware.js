const Analytics = require("../database/models/analytics.model");
const metricsCollector = require("../monitoring/metricsCollector");
const { routerEngine } = require("../router");

function analyticsMiddleware(req, res, next) {
    const startTime = Date.now();
    const service = routerEngine.findService(req.path);

    res.on("finish", () => {
        const responseTimeMs = Date.now() - startTime;
        const statusCode = res.statusCode;
        const isThreatBlocked = statusCode === 403 && req.threatScore >= 75;
        const isRateLimited = statusCode === 429;

        // Record live metrics
        metricsCollector.recordRequest(statusCode, responseTimeMs, isThreatBlocked, isRateLimited);

        // Store Analytics asynchronously to MongoDB (ignore internal admin paths)
        if (!req.path.startsWith("/api/v1/admin")) {
            const clientIp = req.headers["x-forwarded-for"] || req.ip || "127.0.0.1";
            Analytics.create({
                requestId: req.requestId || "req_" + Date.now(),
                timestamp: new Date(),
                method: req.method,
                path: req.path,
                statusCode,
                responseTimeMs,
                clientIp,
                user: {
                    id: req.user ? req.user.id : null,
                    role: req.user ? req.user.role : "guest",
                    authType: req.user ? (req.user.authType || "jwt") : "none"
                },
                service: service ? service.serviceKey : "gateway",
                targetUrl: service ? service.basePath : req.path,
                threatScore: req.threatScore || 0
            }).catch(err => {
                // Silently handle database logging errors
            });
        }
    });

    next();
}

module.exports = analyticsMiddleware;
