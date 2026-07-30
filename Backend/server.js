const env = require("./src/config/env");
const mongoose = require("mongoose");
const app = require("./src/app");
const healthChecker = require("./src/health");
const { serviceRegistry } = require("./src/router");

const PORT = env.PORT;

async function connectDB() {
    try {
        const mongoUri = env.MONGO_URI;
        if (mongoUri) {
            await mongoose.connect(mongoUri);
            console.log(`[Database] MongoDB Connected Successfully.`);
            await serviceRegistry.loadFromDatabase();
        } else {
            console.warn("[Database] MONGO_URI not provided. Skipping Mongo connection.");
        }
    } catch (error) {
        console.error("[Database] MongoDB Connection Error:", error.message);
    }
}

app.listen(PORT, async () => {
    console.log("Starting Sentinel Gateway...");
    await connectDB();
    console.log(`Sentinel Gateway running on port ${PORT}`);

    await healthChecker.checkAllServices();

    setInterval(async () => {
        await healthChecker.checkAllServices();
    }, 10000);
});