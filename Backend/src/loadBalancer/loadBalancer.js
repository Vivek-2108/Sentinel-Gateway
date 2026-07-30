class LoadBalancer {
    constructor() {
        this.counters = {};
    }

    getNextInstance(service, req) {
        const healthyInstances = service.instances.filter(instance => instance.healthy);

        if (healthyInstances.length === 0) {
            return null;
        }

        const strategy = service.loadBalanceStrategy || "round-robin";

        switch (strategy) {
            case "random": {
                const randomIndex = Math.floor(Math.random() * healthyInstances.length);
                return healthyInstances[randomIndex];
            }

            case "least-connections": {
                healthyInstances.sort((a, b) => (a.activeConnections || 0) - (b.activeConnections || 0));
                return healthyInstances[0];
            }

            case "ip-hash": {
                const clientIp = (req && (req.headers["x-forwarded-for"] || req.ip)) || "127.0.0.1";
                let hash = 0;
                for (let i = 0; i < clientIp.length; i++) {
                    hash = (hash << 5) - hash + clientIp.charCodeAt(i);
                    hash |= 0;
                }
                const index = Math.abs(hash) % healthyInstances.length;
                return healthyInstances[index];
            }

            case "round-robin":
            default: {
                if (!this.counters[service.name]) {
                    this.counters[service.name] = 0;
                }
                const index = this.counters[service.name] % healthyInstances.length;
                this.counters[service.name]++;
                return healthyInstances[index];
            }
        }
    }
}

module.exports = LoadBalancer;