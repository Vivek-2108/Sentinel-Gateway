// central place where both objects are created.so that we can export them easily.Instead of creating objects in multiple files and passing them around , we create them once here and export them. This improves maintainability and testability. If we were using Dependency injection framework like NestJS , this file would be a Module.

const ServiceRegistry = require("../registry/serviceRegistry");
const RouterEngine = require("./routerEngine");

const serviceRegistry = new ServiceRegistry();

const routerEngine = new RouterEngine(serviceRegistry);

module.exports = {
    routerEngine,
    serviceRegistry
};

