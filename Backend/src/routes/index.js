const express = require("express");

const router = express.Router();
const healthRouter = require("./health.route");
const registryRouter = require("./registry.route");
const routerRoute = require("./router.route");

router.use("/route", routerRoute);
router.use("/registry", registryRouter);
router.use("/health", healthRouter);

module.exports = router;
