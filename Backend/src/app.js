const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const routes = require("./routes");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();

/* Global Middleware */
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* Routes */
app.use("/api/v1", routes);

/* 404 */
app.use(notFound);

/* Global Error Handler */
app.use(errorHandler);



module.exports = app;
