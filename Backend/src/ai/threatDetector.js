const featureExtractor = require("./featureExtractor");

class ThreatDetector {
    analyzeRequest(req) {
        const features = featureExtractor.extractFeatures(req);
        const reasons = [];
        let eventType = "ANOMALY";

        if (features.sqliScore > 30) {
            reasons.push(`SQL Injection pattern detected (score: ${features.sqliScore})`);
            eventType = "SQL_INJECTION";
        }
        if (features.xssScore > 30) {
            reasons.push(`Cross-Site Scripting (XSS) pattern detected (score: ${features.xssScore})`);
            eventType = "XSS";
        }
        if (features.pathTraversalScore > 0) {
            reasons.push(`Path Traversal attempt detected (score: ${features.pathTraversalScore})`);
            eventType = "PATH_TRAVERSAL";
        }
        if (features.commandInjectionScore > 0) {
            reasons.push(`Command Injection attempt detected (score: ${features.commandInjectionScore})`);
            eventType = "COMMAND_INJECTION";
        }
        if (features.botScore > 50) {
            reasons.push(`Known automated attack bot User-Agent detected (score: ${features.botScore})`);
            eventType = "SUSPICIOUS_BOT";
        }
        if (features.payloadSize > 1024 * 1024) { // > 1MB payload
            reasons.push(`Oversized request body payload (${Math.round(features.payloadSize / 1024)} KB)`);
        }

        // Aggregate risk score (0 - 100%)
        const maxScore = Math.max(
            features.sqliScore,
            features.xssScore,
            features.pathTraversalScore,
            features.commandInjectionScore,
            features.botScore
        );

        let riskScore = maxScore;

        let decision = "ALLOW";
        if (riskScore >= 75) {
            decision = "BLOCK";
        } else if (riskScore >= 40) {
            decision = "FLAG";
        }

        return {
            riskScore,
            decision,
            eventType,
            reasons,
            features
        };
    }
}

module.exports = new ThreatDetector();
