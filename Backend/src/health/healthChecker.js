const axios = require("axios");

class HealthChecker {

    constructor(serviceRegistry) {
        this.serviceRegistry = serviceRegistry;
    }

    async checkAllServices() {
        const services = this.serviceRegistry.getAllServices();

        for (const [serviceName, service] of Object.entries(services)) {
            for (const instance of service.instances) {
                try {
                    await axios.get(instance.url, {  timeout: 2000 });
                    this.serviceRegistry.markHealthy(serviceName,instance.id);
                }catch(err){
                    this.serviceRegistry.markUnhealthy(serviceName,instance.id);
                }
            }
        }
    }
}

module.exports = HealthChecker;


/*
The Health Checker never edits objects directly.It always goes through the registry.That's good encapsulation.
*/