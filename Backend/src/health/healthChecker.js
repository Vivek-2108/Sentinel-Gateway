const axios = require("axios");

class HealthChecker {
    constructor(serviceRegistry) {
        this.serviceRegistry = serviceRegistry;
    }

    async checkAllServices() {
        const services = this.serviceRegistry.getAllServices();
        const checks = [];

        for (const [serviceName, service] of Object.entries(services)) {
            for (const instance of service.instances) {
                checks.push(this.checkInstance(serviceName, instance));
            }
        }

        await Promise.allSettled(checks);
    }

    async checkInstance(serviceName, instance) {
        const healthUrl = instance.url.endsWith("/") ? `${instance.url}health` : `${instance.url}/health`;
        try {
            await axios.get(healthUrl, { timeout: 2000 });
            this.serviceRegistry.markHealthy(serviceName, instance.id);
        } catch (err) {
            // Fallback check root URL
            try {
                await axios.get(instance.url, { timeout: 1500 });
                this.serviceRegistry.markHealthy(serviceName, instance.id);
            } catch (fallbackErr) {
                this.serviceRegistry.markUnhealthy(serviceName, instance.id);
            }
        }
    }
}

module.exports = HealthChecker;