function requestValidation(req, res, next) {
    // Validate URI decoding / null byte attack
    try {
        decodeURIComponent(req.path);
    } catch (e) {
        return res.status(400).json({
            success: false,
            message: "Malformed URI path"
        });
    }

    if (req.path.includes("\0") || req.url.includes("\0")) {
        return res.status(400).json({
            success: false,
            message: "Null byte detected in request URL"
        });
    }

    next();
}

module.exports = requestValidation;
