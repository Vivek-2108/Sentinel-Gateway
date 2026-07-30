const threatDetector = require("../ai/threatDetector");
const SecurityEvent = require("../database/models/securityEvent.model");

async function threatDetection(req, res, next) {
    try {
        const analysis = await threatDetector.analyzeRequest(req);

        req.threatScore = analysis.riskScore;
        req.threatDetails = analysis;

        if (analysis.decision === "BLOCK") {
            const clientIp = req.headers["x-forwarded-for"] || req.ip || "127.0.0.1";
            
            // Asynchronously log security block event to DB
            SecurityEvent.create({
                requestId: req.requestId || "unknown",
                eventType: analysis.eventType,
                riskScore: analysis.riskScore,
                actionTaken: "BLOCKED",
                clientIp,
                path: req.path,
                method: req.method,
                headers: { "user-agent": req.headers["user-agent"] },
                reasons: analysis.reasons
            }).catch(err => console.error("Error logging SecurityEvent:", err.message));

            return res.status(403).json({
                success: false,
                message: "Security Risk Warning: Request blocked by Sentinel AI Threat Detection Engine.",
                threatScore: analysis.riskScore,
                reasons: analysis.reasons
            });
        }

        next();
    } catch (err) {
        console.error("Threat Detection Error:", err.message);
        next();
    }
}

module.exports = threatDetection;
