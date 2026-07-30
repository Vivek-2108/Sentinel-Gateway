const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, "../../.env") });

module.exports = {
    PORT: process.env.PORT || 3000,
    NODE_ENV: process.env.NODE_ENV || "development",
    MONGO_URI: (process.env.MONGO_URI || "").replace(/\/+$/, ""),
    JWT_SECRET: process.env.JWT_SECRET || "super-secret-key",
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "1h"
};