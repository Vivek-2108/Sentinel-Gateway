const jwtService = require("./jwtService");
const policies = require("./routePolicy");

function authentication(req, res, next) {

    const policy = policies.find(rule =>
        req.path.startsWith(rule.path)
    );

    if (!policy || !policy.auth) {
        return next();
    }

    const header = req.headers.authorization;

    if (!header) {
        return res.status(401).json({
            success: false,
            message: "Authorization header missing"
        });
    }

    const token = header.replace("Bearer ", "");

    try {

        const payload = jwtService.verify(token);

        req.user = payload;

        next();

    } catch (err) {

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });

    }

}

module.exports = authentication;