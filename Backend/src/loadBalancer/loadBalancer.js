class LoadBalancer {

    constructor() {
        this.counters = {};
    }

    getNextInstance(service) {

        const healthyInstances = service.instances.filter(
            instance => instance.healthy
        );

        if (healthyInstances.length === 0) {
            return null;
        }

        if (!this.counters[service.name]) {
            this.counters[service.name] = 0;
        }

        const index =
            this.counters[service.name] % healthyInstances.length;

        this.counters[service.name]++;

        return healthyInstances[index];
    }

}

module.exports = LoadBalancer;