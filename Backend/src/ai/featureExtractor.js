class FeatureExtractor {
    extractFeatures(req) {
        const bodyStr = JSON.stringify(req.body || {});
        const queryStr = JSON.stringify(req.query || {});
        const fullContent = `${req.path} ${queryStr} ${bodyStr}`;
        const lowerContent = fullContent.toLowerCase();

        // 1. Calculate Shannon Entropy (Information Randomness / Obfuscation)
        const entropy = this.calculateShannonEntropy(fullContent);
        const entropyScore = this.scoreEntropy(entropy, fullContent.length);

        // 2. Character & Encoding Anomaly Density
        const symbolRatio = this.calculateSymbolRatio(fullContent);
        const obfuscationScore = this.detectObfuscation(fullContent);

        // 3. Known Threat Pattern Signatures
        const sqliScore = this.detectSQLi(lowerContent);
        const xssScore = this.detectXSS(lowerContent);
        const pathTraversalScore = this.detectPathTraversal(lowerContent);
        const commandInjectionScore = this.detectCommandInjection(lowerContent);
        const botScore = this.detectBot(req.headers["user-agent"] || "");

        // 4. ML Anomaly Classifier Score (Combines Entropy + Symbol Ratio + Obfuscation)
        const anomalyScore = this.classifyAnomaly(entropyScore, symbolRatio, obfuscationScore);

        return {
            entropy,
            entropyScore,
            symbolRatio,
            obfuscationScore,
            anomalyScore,
            sqliScore,
            xssScore,
            pathTraversalScore,
            commandInjectionScore,
            botScore,
            payloadSize: (req.headers["content-length"] ? parseInt(req.headers["content-length"]) : bodyStr.length)
        };
    }

    /**
     * Calculate Shannon Entropy H(X) = - SUM( p(x) * log2(p(x)) )
     */
    calculateShannonEntropy(str) {
        if (!str || str.length === 0) return 0;
        const charCounts = {};
        for (const char of str) {
            charCounts[char] = (charCounts[char] || 0) + 1;
        }

        let entropy = 0;
        const len = str.length;
        for (const count of Object.values(charCounts)) {
            const p = count / len;
            entropy -= p * Math.log2(p);
        }
        return parseFloat(entropy.toFixed(3));
    }

    scoreEntropy(entropy, length) {
        if (length < 15) return 0;
        if (entropy > 4.8) return 90;
        if (entropy > 4.2) return 60;
        if (entropy > 3.6) return 30;
        return 0;
    }

    calculateSymbolRatio(str) {
        if (!str || str.length === 0) return 0;
        const specialSymbols = (str.match(/['";<>%\\$&{}|`]/g) || []).length;
        return parseFloat((specialSymbols / str.length).toFixed(3));
    }

    detectObfuscation(str) {
        let score = 0;
        // Hex encoding (%27, \x27)
        const hexMatches = (str.match(/%[0-9a-fA-F]{2}|\\x[0-9a-fA-F]{2}/g) || []).length;
        // Unicode encoding (\u0027)
        const unicodeMatches = (str.match(/\\u[0-9a-fA-F]{4}/g) || []).length;

        if (hexMatches > 2) score += 50;
        if (unicodeMatches > 2) score += 60;
        return Math.min(100, score);
    }

    /**
     * ML Anomaly Classifier Model (Statistical Multi-Feature Ensemble)
     */
    classifyAnomaly(entropyScore, symbolRatio, obfuscationScore) {
        // High density of special symbols (> 20%) triggers anomaly score
        let symbolScore = 0;
        if (symbolRatio > 0.25) symbolScore = 85;
        else if (symbolRatio > 0.15) symbolScore = 50;

        // Weighted ensemble prediction
        const modelScore = (entropyScore * 0.35) + (symbolScore * 0.35) + (obfuscationScore * 0.30);
        return Math.min(100, Math.round(modelScore));
    }

    detectSQLi(text) {
        const patterns = [
            /('|"|;)\s*(or|and)\s*('|"|\d|\w)/i,
            /union\s+(all\s+)?select/i,
            /drop\s+table/i,
            /exec(\s|\+)+(s|x)p\w+/i,
            /benchmark\s*\(/i,
            /sleep\s*\(\s*\d+\s*\)/i,
            /--/,
            /\/\*/
        ];
        let matches = 0;
        for (const pattern of patterns) {
            if (pattern.test(text)) matches++;
        }
        return Math.min(100, matches * 45);
    }

    detectXSS(text) {
        const patterns = [
            /<script[^>]*>/i,
            /javascript\s*:/i,
            /on(error|load|click|mouseover|submit)\s*=/i,
            /<iframe[^>]*>/i,
            /<img[^>]+src[^\w]*=/i,
            /document\.cookie/i,
            /alert\s*\(/i
        ];
        let matches = 0;
        for (const pattern of patterns) {
            if (pattern.test(text)) matches++;
        }
        return Math.min(100, matches * 45);
    }

    detectPathTraversal(text) {
        const patterns = [
            /\.\.\//,
            /\.\.\\/,
            /\/etc\/passwd/i,
            /c:\\boot\.ini/i,
            /\/proc\/self\/environ/i
        ];
        for (const pattern of patterns) {
            if (pattern.test(text)) return 90;
        }
        return 0;
    }

    detectCommandInjection(text) {
        const patterns = [
            /;\s*(ls|cat|whoami|id|pwd|netcat|nc|curl|wget|bash|sh)\b/i,
            /\|\s*(ls|cat|whoami|id|pwd|netcat|nc|curl|wget|bash|sh)\b/i,
            /`.*`/
        ];
        for (const pattern of patterns) {
            if (pattern.test(text)) return 95;
        }
        return 0;
    }

    detectBot(userAgent) {
        if (!userAgent) return 0;
        const botPatterns = [/sqlmap/i, /nikto/i, /nmap/i, /masscan/i, /zgrab/i, /gobuster/i, /dirbuster/i];
        for (const pattern of botPatterns) {
            if (pattern.test(userAgent)) return 100;
        }
        return 0;
    }
}

module.exports = new FeatureExtractor();
