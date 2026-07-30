const express = require("express");

const router = express.Router();
const healthRouter = require("./health.route");
const registryRouter = require("./registry.route");
const routerRoute = require("./router.route");
const servicesRoute = require("./services.route");
const adminRoute = require("./admin.route");
const metricsRoute = require("./metrics.route");

router.use("/admin", adminRoute);
router.use("/admin", metricsRoute);
router.use("/metrics", metricsRoute);
router.use("/services", servicesRoute);
router.use("/route", routerRoute);
router.use("/registry", registryRouter);
router.use("/health", healthRouter);

module.exports = router;
