class ServiceRegistry{
    constructor(){
        this.services = {
            "user-service": {
             name: "User Service",
             basePath: "/users",
             instances: [
             {
                id: "user-1",
                url: "http://localhost:5001",
                healthy: true
             },
             {
                id: "user-2",
                url: "http://localhost:5004",
                healthy: true
             }
            ]
          },

            "payment-service":{
                name: "Payment Service",
                basePath: "/payments",
                instances: [
                    {
                        id: "payment-1",
                        url: "http://localhost:5002",
                        healthy: true
                    }
                ]
            },

            "order-service":{
                name: "Order Service",
                basePath: "/orders",
                instances: [
                    {
                        id: "order-1",
                        url: "http://localhost:5003",
                        healthy: true
                    }
                ]
            }
        };
    }

    getAllServices(){
        return this.services;
    }

    getService(serviceName){
        return this.services[serviceName];
    }

    getHealthyInstances(serviceName){
        const service = this.services[serviceName];

        if (!service) return [];

        return service.instances.filter(instance => instance.healthy);
    }

    markHealthy(serviceName, instanceId){
         const service = this.getService(serviceName);

         if (!service) return;

         const instance = service.instances.find( instance => instance.id === instanceId);

         if (instance) {
              instance.healthy = true;
         }

    }

    markUnhealthy(serviceName, instanceId){

        const service = this.getService(serviceName);

        if (!service) return;

        const instance = service.instances.find(instance => instance.id === instanceId);

        if (instance){
            instance.healthy = false;
        }

    }


}

module.exports= ServiceRegistry;

// module.exports = new ServiceRegistry();


// Why class - we can add different methods like removeService() , updateHealth() , addInstance() and Everything related to services stays inside one class.