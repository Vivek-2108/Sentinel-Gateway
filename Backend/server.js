require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./src/app");
const healthChecker = require("./src/health");
const { serviceRegistry } = require("./src/router");

const PORT = process.env.PORT || 3000;

async function connectDB() {
    try {
        if (process.env.MONGO_URI) {
            await mongoose.connect(process.env.MONGO_URI);
            console.log(`MongoDB Connected Successfully`);
            await serviceRegistry.loadFromDatabase();
        } else {
            console.warn("MONGO_URI not provided. Skipping Mongo connection.");
        }
    } catch (error) {
        console.error("MongoDB Connection Error:", error.message);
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