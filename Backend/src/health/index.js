const HealthChecker = require("./healthChecker");
const { serviceRegistry } = require("../router");

const healthChecker = new HealthChecker(serviceRegistry);

module.exports = healthChecker;