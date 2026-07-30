const ProxyService = require("../proxy/proxyService");
const { routerEngine } = require("../router");

const proxyService = new ProxyService();
const loadBalancer = require("../loadBalancer");

function gateway(req, res, next) {
    const service = routerEngine.findService(req.path);

    if (!service) {
        return next();
    }

    const instance = loadBalancer.getNextInstance(service, req);

    if (!instance) {
        return res.status(503).json({
            success: false,
            message: `No healthy instance available for service ${service.name}`
        });
    }

    instance.activeConnections = (instance.activeConnections || 0) + 1;
    res.on("finish", () => {
        instance.activeConnections = Math.max(0, (instance.activeConnections || 1) - 1);
    });
    res.on("close", () => {
        instance.activeConnections = Math.max(0, (instance.activeConnections || 1) - 1);
    });

    const proxy = proxyService.create(instance.url, service.basePath);
    return proxy(req, res, next);
}

module.exports = gateway;



/*

We are not using a load balancer.We're simply picking service.instances[0](or the first healthy instance).
Later
Round Robin replaces this.No code changes.

*/