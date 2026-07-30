const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const routes = require("./routes");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");
const authentication = require("./auth/authMiddleware");
const gateway = require("./middleware/gateway");

const app = express();

//Imports
const requestId = require("./middleware/requestId");
const logger = require("./middleware/logger");

/* Global Middleware (Order Matters)*/
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestId);
app.use(logger);
app.use(authentication);

/* Routes */
// app.use("/api/v1", routes);

app.use(gateway);

/* 404 */
app.use(notFound);

/* Global Error Handler */
app.use(errorHandler);



module.exports = app;
