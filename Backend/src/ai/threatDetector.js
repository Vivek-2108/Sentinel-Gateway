const featureExtractor = require("./featureExtractor");
const llmAnalyzer = require("./llmAnalyzer");

class ThreatDetector {
    async analyzeRequest(req) {
        const features = featureExtractor.extractFeatures(req);
        const reasons = [];
        let eventType = "ANOMALY";

        // 1. Signature-based Fast Pass Evaluation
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

        const signatureMax = Math.max(
            features.sqliScore,
            features.xssScore,
            features.pathTraversalScore,
            features.commandInjectionScore,
            features.botScore
        );

        let riskScore = Math.max(signatureMax, features.anomalyScore);

        // 2. High-Confidence Signature Fast Block (No LLM overhead needed)
        if (signatureMax >= 75) {
            return {
                riskScore: signatureMax,
                decision: "BLOCK",
                eventType,
                reasons,
                features
            };
        }

        // 3. LLM Deep Semantic Inspection for Unique / Abnormal Requests
        const isAbnormal = riskScore >= 40 || features.anomalyScore >= 40;
        if (isAbnormal) {
            const llmResult = await llmAnalyzer.analyzeAbnormalRequest(req, features);
            if (llmResult.threatDetected) {
                riskScore = Math.max(riskScore, llmResult.riskScore || 85);
                reasons.push(llmResult.reasoning);
                eventType = llmResult.attackCategory || "ZERO_DAY_ANOMALY";
            }
        }

        if (features.payloadSize > 1024 * 1024) {
            reasons.push(`Oversized request payload anomaly (${Math.round(features.payloadSize / 1024)} KB)`);
        }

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
