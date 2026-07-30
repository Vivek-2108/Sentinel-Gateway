const jwtService = require("./jwtService");
const policies = require("./routePolicy");

function authentication(req, res, next) {
    const policy = policies.find(rule => req.path.startsWith(rule.path));

    if (!policy || !policy.auth) {
        return next();
    }

    const header = req.headers.authorization;

    // If Authorization header is missing, check if API Key is provided instead
    if (!header) {
        if (req.headers["x-api-key"] || req.query["api_key"]) {
            return next(); // Let apiKeyAuthentication handle it
        }
        return res.status(401).json({
            success: false,
            message: "Authorization header missing (Provide Bearer token or X-API-Key)"
        });
    }

    const token = header.replace("Bearer ", "");

    try {
        const payload = jwtService.verify(token);
        req.user = {
            ...payload,
            authType: "jwt"
        };
        next();
    } catch (err) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired JWT token"
        });
    }
}

module.exports = authentication;