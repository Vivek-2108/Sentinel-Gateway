const { createProxyMiddleware, fixRequestBody } = require("http-proxy-middleware");

class ProxyService {
    constructor() {
        this.cache = new Map();
    }

    create(target, basePath) {
        const cacheKey = `${target}:${basePath}`;
        if (this.cache.has(cacheKey)) {
            return this.cache.get(cacheKey);
        }

        const proxyHandler = createProxyMiddleware({
            target,
            changeOrigin: true,
            pathRewrite: {
                [`^${basePath}`]: ""
            },
            on: {
                proxyReq(proxyReq, req) {
                    // Restream parsed JSON body if consumed by express.json()
                    fixRequestBody(proxyReq, req);

                    if (req.requestId) {
                        proxyReq.setHeader("X-Request-ID", req.requestId);
                    }
                    if (req.user) {
                        proxyReq.setHeader("X-User-Id", req.user.id || "");
                        proxyReq.setHeader("X-User-Role", req.user.role || "guest");
                    }
                }
            }
        });

        this.cache.set(cacheKey, proxyHandler);
        return proxyHandler;
    }
}

module.exports = ProxyService;