class RouterEngine{
    constructor(serviceRegistry) {
        this.serviceRegistry = serviceRegistry;
    }

    findService(path) {
        const services = this.serviceRegistry.getAllServices();

        for (const service of Object.values(services)) {
            if (path.startsWith(service.basePath)) {
                return service;
            }
        }
        return null;
    }
}

module.exports = RouterEngine;