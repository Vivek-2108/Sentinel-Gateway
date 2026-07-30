const { createProxyMiddleware } = require("http-proxy-middleware");

class ProxyService {
    create(target, basePath) {
        return createProxyMiddleware({
            target,
            changeOrigin: true,
            pathRewrite: {

                [`^${basePath}`]: ""

            },

            on: {

                proxyReq(proxyReq, req) {

                    proxyReq.setHeader(
                        "X-Request-ID",
                        req.requestId
                    );

                    if (req.user) {

                        proxyReq.setHeader(
                            "X-User-Id",
                            req.user.id
                        );

                        proxyReq.setHeader(
                            "X-User-Role",
                            req.user.role
                        );

                    }

                }

            }

        });
    }
}

module.exports = ProxyService;

/*
Why path rewrite ?
 Rewrite the request path before forwarding.
 Example: /users/profile → /profile
 Prevents 404 errors when the service doesn't use the /users prefix.
*/