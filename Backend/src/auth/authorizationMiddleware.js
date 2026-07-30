const { routerEngine } = require("../router");

function authorization(req, res, next) {
    const service = routerEngine.findService(req.path);
    
    // If service doesn't specify roles or auth is none, pass through
    if (!service || !service.requiredRoles || service.requiredRoles.length === 0) {
        return next();
    }

    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required for this resource"
        });
    }

    const hasRole = service.requiredRoles.includes(req.user.role);
    if (!hasRole) {
        return res.status(403).json({
            success: false,
            message: `Access denied. Requires one of: [${service.requiredRoles.join(", ")}]`
        });
    }

    next();
}

module.exports = authorization;
