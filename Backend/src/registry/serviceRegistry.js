const ServiceModel = require("../database/models/service.model");

class ServiceRegistry {
    constructor() {
        this.services = {
            "user-service": {
                name: "User Service",
                serviceKey: "user-service",
                basePath: "/users",
                authentication: "jwt",
                requiredRoles: ["user", "admin"],
                rateLimit: 100,
                loadBalanceStrategy: "round-robin",
                threatDetectionEnabled: true,
                enabled: true,
                instances: [
                    { id: "user-1", url: "http://localhost:5001", healthy: true, activeConnections: 0 },
                    { id: "user-2", url: "http://localhost:5004", healthy: true, activeConnections: 0 }
                ]
            },
            "payment-service": {
                name: "Payment Service",
                serviceKey: "payment-service",
                basePath: "/payments",
                authentication: "jwt",
                requiredRoles: ["user", "admin"],
                rateLimit: 50,
                loadBalanceStrategy: "round-robin",
                threatDetectionEnabled: true,
                enabled: true,
                instances: [
                    { id: "payment-1", url: "http://localhost:5002", healthy: true, activeConnections: 0 }
                ]
            },
            "order-service": {
                name: "Order Service",
                serviceKey: "order-service",
                basePath: "/orders",
                authentication: "jwt",
                requiredRoles: ["user", "admin"],
                rateLimit: 60,
                loadBalanceStrategy: "round-robin",
                threatDetectionEnabled: true,
                enabled: true,
                instances: [
                    { id: "order-1", url: "http://localhost:5003", healthy: true, activeConnections: 0 }
                ]
            }
        };
    }

    async loadFromDatabase() {
        try {
            const count = await ServiceModel.countDocuments();
            if (count === 0) {
                // Seed default services into DB
                const defaultList = Object.values(this.services);
                await ServiceModel.insertMany(defaultList);
                console.log("[ServiceRegistry] Seeded initial services to MongoDB.");
            } else {
                const dbServices = await ServiceModel.find({ enabled: true });
                const newMap = {};
                for (const svc of dbServices) {
                    newMap[svc.serviceKey] = svc.toObject();
                }
                this.services = newMap;
                console.log(`[ServiceRegistry] Loaded ${dbServices.length} services from MongoDB.`);
            }
        } catch (error) {
            console.warn("[ServiceRegistry] Error connecting/loading from DB, using fallback defaults:", error.message);
        }
    }

    getAllServices() {
        return this.services;
    }

    getService(serviceName) {
        return this.services[serviceName];
    }

    getHealthyInstances(serviceName) {
        const service = this.services[serviceName];
        if (!service) return [];
        return service.instances.filter(instance => instance.healthy);
    }

    markHealthy(serviceName, instanceId) {
        const service = this.getService(serviceName);
        if (!service) return;
        const instance = service.instances.find(inst => inst.id === instanceId);
        if (instance) {
            instance.healthy = true;
        }
    }

    markUnhealthy(serviceName, instanceId) {
        const service = this.getService(serviceName);
        if (!service) return;
        const instance = service.instances.find(inst => inst.id === instanceId);
        if (instance) {
            instance.healthy = false;
        }
    }

    async registerService(serviceData) {
        const service = await ServiceModel.create(serviceData);
        this.services[service.serviceKey] = service.toObject();
        return service;
    }

    async updateService(serviceKey, serviceData) {
        const updated = await ServiceModel.findOneAndUpdate(
            { serviceKey },
            serviceData,
            { new: true }
        );
        if (updated) {
            this.services[serviceKey] = updated.toObject();
        }
        return updated;
    }

    async removeService(serviceKey) {
        await ServiceModel.deleteOne({ serviceKey });
        delete this.services[serviceKey];
    }
}

module.exports = ServiceRegistry;