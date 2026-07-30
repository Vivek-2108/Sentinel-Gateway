const featureExtractor = require("./featureExtractor");

class ThreatDetector {
    analyzeRequest(req) {
        const features = featureExtractor.extractFeatures(req);
        const reasons = [];
        let eventType = "ANOMALY";

        // 1. Signature-based Evaluation
        if (features.sqliScore > 30) {
            reasons.push(`SQL Injection signature detected (Score: ${features.sqliScore}%)`);
            eventType = "SQL_INJECTION";
        }
        if (features.xssScore > 30) {
            reasons.push(`XSS script signature detected (Score: ${features.xssScore}%)`);
            eventType = "XSS";
        }
        if (features.pathTraversalScore > 0) {
            reasons.push(`Path Traversal pattern detected (Score: ${features.pathTraversalScore}%)`);
            eventType = "PATH_TRAVERSAL";
        }
        if (features.commandInjectionScore > 0) {
            reasons.push(`Command Injection pattern detected (Score: ${features.commandInjectionScore}%)`);
            eventType = "COMMAND_INJECTION";
        }
        if (features.botScore > 50) {
            reasons.push(`Known automated scanner bot User-Agent detected (Score: ${features.botScore}%)`);
            eventType = "SUSPICIOUS_BOT";
        }

        // 2. Statistical ML Anomaly Evaluation (Catches Zero-Day & Obfuscated Attacks)
        if (features.anomalyScore >= 60) {
            reasons.push(`AI ML Model Anomaly Detected: High Entropy (${features.entropy} bits) & Obfuscated Character Density (${Math.round(features.symbolRatio * 100)}%)`);
            if (eventType === "ANOMALY") eventType = "ANOMALY";
        }

        if (features.payloadSize > 1024 * 1024) { // > 1MB payload
            reasons.push(`Oversized request payload anomaly (${Math.round(features.payloadSize / 1024)} KB)`);
        }

        // 3. Composite Ensemble Risk Score Calculation
        const signatureMax = Math.max(
            features.sqliScore,
            features.xssScore,
            features.pathTraversalScore,
            features.commandInjectionScore,
            features.botScore
        );

        // Final Risk Score = max of signature risk and ML statistical anomaly score
        const riskScore = Math.max(signatureMax, features.anomalyScore);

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
