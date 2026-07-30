class MetricsCollector {
    constructor() {
        this.totalRequests = 0;
        this.totalErrors = 0;
        this.blockedThreats = 0;
        this.rateLimitBlocks = 0;
        this.totalLatencyMs = 0;
        this.latencies = [];
        this.startTime = Date.now();
    }

    recordRequest(statusCode, responseTimeMs, isThreatBlocked = false, isRateLimited = false) {
        this.totalRequests++;
        this.totalLatencyMs += responseTimeMs;
        this.latencies.push(responseTimeMs);

        if (this.latencies.length > 1000) {
            this.latencies.shift(); // Keep latest 1000 samples
        }

        if (statusCode >= 400) {
            this.totalErrors++;
        }
        if (isThreatBlocked) {
            this.blockedThreats++;
        }
        if (isRateLimited) {
            this.rateLimitBlocks++;
        }
    }

    getStats() {
        const uptimeSeconds = Math.floor((Date.now() - this.startTime) / 1000);
        const rps = uptimeSeconds > 0 ? (this.totalRequests / uptimeSeconds).toFixed(2) : 0;
        const avgLatency = this.totalRequests > 0 ? (this.totalLatencyMs / this.totalRequests).toFixed(2) : 0;

        const sorted = [...this.latencies].sort((a, b) => a - b);
        const p95 = sorted.length > 0 ? sorted[Math.floor(sorted.length * 0.95)] || 0 : 0;
        const p99 = sorted.length > 0 ? sorted[Math.floor(sorted.length * 0.99)] || 0 : 0;

        return {
            uptimeSeconds,
            totalRequests: this.totalRequests,
            requestsPerSecond: parseFloat(rps),
            totalErrors: this.totalErrors,
            errorRatePercentage: this.totalRequests > 0 ? parseFloat(((this.totalErrors / this.totalRequests) * 100).toFixed(2)) : 0,
            avgLatencyMs: parseFloat(avgLatency),
            p95LatencyMs: p95,
            p99LatencyMs: p99,
            blockedThreats: this.blockedThreats,
            rateLimitBlocks: this.rateLimitBlocks
        };
    }

    toPrometheusFormat() {
        const stats = this.getStats();
        return `# HELP sentinel_requests_total Total number of HTTP requests processed
# TYPE sentinel_requests_total counter
sentinel_requests_total ${stats.totalRequests}

# HELP sentinel_errors_total Total number of HTTP errors
# TYPE sentinel_errors_total counter
sentinel_errors_total ${stats.totalErrors}

# HELP sentinel_blocked_threats_total Total threats blocked by AI engine
# TYPE sentinel_blocked_threats_total counter
sentinel_blocked_threats_total ${stats.blockedThreats}

# HELP sentinel_rate_limit_blocks_total Total requests blocked by rate limiter
# TYPE sentinel_rate_limit_blocks_total counter
sentinel_rate_limit_blocks_total ${stats.rateLimitBlocks}

# HELP sentinel_latency_avg_milliseconds Average latency in milliseconds
# TYPE sentinel_latency_avg_milliseconds gauge
sentinel_latency_avg_milliseconds ${stats.avgLatencyMs}

# HELP sentinel_requests_per_second Requests per second
# TYPE sentinel_requests_per_second gauge
sentinel_requests_per_second ${stats.requestsPerSecond}
`;
    }
}

module.exports = new MetricsCollector();
