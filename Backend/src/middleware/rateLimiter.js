const redisClient = require("../cache/redisClient");
const { routerEngine } = require("../router");

async function rateLimiter(req, res, next) {
    const service = routerEngine.findService(req.path);
    const limit = (req.user && req.user.rateLimit) || (service && service.rateLimit) || 60; // requests per minute
    
    // Identifier key: User ID or Client IP
    const clientId = req.user ? req.user.id : (req.headers["x-forwarded-for"] || req.ip || "127.0.0.1");
    const serviceKey = service ? service.serviceKey : "global";
    const redisKey = `ratelimit:${serviceKey}:${clientId}`;

    try {
        const currentCount = await redisClient.incrWithExpire(redisKey, 60);

        res.setHeader("X-RateLimit-Limit", limit);
        res.setHeader("X-RateLimit-Remaining", Math.max(0, limit - currentCount));

        if (currentCount > limit) {
            return res.status(429).json({
                success: false,
                message: "Rate limit exceeded. Too many requests. Please try again later.",
                retryAfterSeconds: 60
            });
        }

        next();
    } catch (err) {
        console.error("Rate Limiter Error:", err.message);
        next();
    }
}

module.exports = rateLimiter;
