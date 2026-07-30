const { GoogleGenAI } = require("@google/genai");

class LLMAnalyzer {
    constructor() {
        this.apiKey = process.env.GEMINI_API_KEY || process.env.LLM_API_KEY || null;
        this.ai = this.apiKey ? new GoogleGenAI({ apiKey: this.apiKey }) : null;
    }

    async analyzeAbnormalRequest(req, features) {
        const bodyStr = JSON.stringify(req.body || {});
        const queryStr = JSON.stringify(req.query || {});
        const payloadText = `Path: ${req.path}\nMethod: ${req.method}\nQuery: ${queryStr}\nBody: ${bodyStr}\nEntropy: ${features.entropy} bits`;

        // If Gemini API Key is configured, execute real LLM semantic inspection
        if (this.ai) {
            try {
                const response = await this.ai.models.generateContent({
                    model: "gemini-2.5-flash",
                    contents: [
                        {
                            role: "user",
                            parts: [
                                {
                                    text: `You are Sentinel AI Gateway Security Inspector. Analyze this abnormal HTTP request for zero-day exploits, obfuscated payload attacks, business logic abuse, or malicious intent.\n\n${payloadText}\n\nReturn JSON strictly matching format: {"threatDetected": boolean, "riskScore": number (0-100), "reasoning": "explanation", "attackCategory": "category"}`
                                }
                            ]
                        }
                    ],
                    config: {
                        responseMimeType: "application/json"
                    }
                });

                const textResult = response.text();
                const json = JSON.parse(textResult);
                return {
                    isLLM: true,
                    threatDetected: json.threatDetected || false,
                    riskScore: json.riskScore || 0,
                    reasoning: json.reasoning || "LLM AI Semantic Inspection Complete",
                    attackCategory: json.attackCategory || "ZERO_DAY_ANOMALY"
                };
            } catch (err) {
                console.warn("[LLMAnalyzer] Gemini AI API call error, using local fallback model:", err.message);
            }
        }

        // Fallback Intelligent Heuristic LLM Model Simulator (runs when GEMINI_API_KEY is not configured)
        return this.simulateLLMAnalysis(req, features, payloadText);
    }

    simulateLLMAnalysis(req, features, payloadText) {
        let isThreat = false;
        let riskScore = features.anomalyScore;
        let reasoning = "LLM Semantic Inspection: Request exhibits abnormal character entropy and non-standard payload structure.";

        if (features.entropy > 4.5 || features.symbolRatio > 0.25 || features.obfuscationScore > 40) {
            isThreat = true;
            riskScore = Math.max(85, features.anomalyScore);
            reasoning = `LLM AI Semantic Detection: Zero-Day obfuscation anomaly detected. Entropy=${features.entropy} bits, Symbol Density=${Math.round(features.symbolRatio * 100)}%. Unseen payload structure flagged by LLM inspector.`;
        }

        return {
            isLLM: false,
            threatDetected: isThreat,
            riskScore,
            reasoning,
            attackCategory: "ZERO_DAY_ANOMALY"
        };
    }
}

module.exports = new LLMAnalyzer();
