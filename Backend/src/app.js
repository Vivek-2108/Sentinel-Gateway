const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const path = require("path");
const fs = require("fs");

const routes = require("./routes");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

// Core Middleware Pipeline
const requestId = require("./middleware/requestId");
const logger = require("./middleware/logger");
const analyticsMiddleware = require("./middleware/analyticsMiddleware");
const requestValidation = require("./middleware/requestValidation");
const authentication = require("./auth/authMiddleware");
const apiKeyAuthentication = require("./auth/apiKeyMiddleware");
const authorization = require("./auth/authorizationMiddleware");
const threatDetection = require("./middleware/threatDetectionMiddleware");
const rateLimiter = require("./middleware/rateLimiter");
const gateway = require("./middleware/gateway");

const app = express();

/* Global Security & Middleware Pipeline */
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// 1. Request ID Assignment & Basic Logger
app.use(requestId);
app.use(logger);

// 2. Serve React Web Dashboard UI
const distPath = path.join(__dirname, "../../Frontend/dist");
const staticPath = fs.existsSync(distPath) ? distPath : path.join(__dirname, "../../Frontend");
app.use("/dashboard", express.static(staticPath));
app.use("/assets", express.static(path.join(staticPath, "assets")));

// 3. Metrics & Analytics Response Interceptor
app.use(analyticsMiddleware);

// 4. Request Malformation / Null Byte Validation
app.use(requestValidation);

// 5. Management & Metrics API Routes
app.use("/api/v1", routes);

// Root path redirect to /dashboard
app.get("/", (req, res, next) => {
    if (req.path === "/") {
        return res.redirect("/dashboard");
    }
    next();
});

// 6. Public / Backend Service Pipeline
app.use(authentication);
app.use(apiKeyAuthentication);
app.use(authorization);
app.use(threatDetection);
app.use(rateLimiter);

// 7. Reverse Proxy Engine
app.use(gateway);

/* 404 Handler */
app.use(notFound);

/* Global Error Handler */
app.use(errorHandler);

module.exports = app;
