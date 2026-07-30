class FeatureExtractor {
    extractFeatures(req) {
        const bodyStr = JSON.stringify(req.body || {});
        const queryStr = JSON.stringify(req.query || {});
        const headersStr = JSON.stringify(req.headers || {});
        const fullContent = `${req.path} ${queryStr} ${bodyStr}`.toLowerCase();

        return {
            sqliScore: this.detectSQLi(fullContent),
            xssScore: this.detectXSS(fullContent),
            pathTraversalScore: this.detectPathTraversal(fullContent),
            commandInjectionScore: this.detectCommandInjection(fullContent),
            botScore: this.detectBot(req.headers["user-agent"] || ""),
            payloadSize: (req.headers["content-length"] ? parseInt(req.headers["content-length"]) : bodyStr.length)
        };
    }

    detectSQLi(text) {
        const patterns = [
            /(\b)(select|insert|update|delete|drop|union|truncate|alter)(\b)/i,
            /('|"|;)\s*(or|and)\s*('|"|\d|\w)/i,
            /--/,
            /\/\*/,
            /exec(\s|\+)+(s|x)p\w+/i,
            /benchmark\s*\(/i,
            /sleep\s*\(\s*\d+\s*\)/i
        ];
        let matches = 0;
        for (const pattern of patterns) {
            if (pattern.test(text)) matches++;
        }
        return Math.min(100, matches * 40);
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
        if (!userAgent) return 50; // Missing UA is suspicious
        const botPatterns = [/sqlmap/i, /nikto/i, /nmap/i, /masscan/i, /zgrab/i, /gobuster/i, /dirbuster/i];
        for (const pattern of botPatterns) {
            if (pattern.test(userAgent)) return 100;
        }
        return 0;
    }
}

module.exports = new FeatureExtractor();
