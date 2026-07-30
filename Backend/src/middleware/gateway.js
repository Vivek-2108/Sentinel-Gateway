const ProxyService = require("../proxy/proxyService");
const { routerEngine } = require("../router");

const proxyService = new ProxyService();
const loadBalancer = require("../loadBalancer");

function gateway(req, res, next) {

    const service = routerEngine.findService(req.path);

    if (!service) {
        return next();
    }

    // const instance = service.instances.find(instance => instance.healthy);
    const instance = loadBalancer.getNextInstance(service);

    if (!instance) {
        return res.status(503).json({
            success: false,
            message: "No healthy instance available"
        });
    }

    const proxy = proxyService.create(instance.url, service.basePath);

    return proxy(req, res, next);

}

module.exports = gateway;



/*

We are not using a load balancer.We're simply picking service.instances[0](or the first healthy instance).
Later
Round Robin replaces this.No code changes.

*/