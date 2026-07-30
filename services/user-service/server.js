const express = require("express");

const app = express();

const PORT = 5001;

app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        service: "User Service",
        message: "User Service Running"
    });
});

app.get("/health", (req, res) => {
    res.status(200).json({
        status: "UP",
        service: "User Service",
        timestamp: new Date().toISOString()
    });
});

app.get("/profile", (req, res) => {
    res.json({
        success: true,
        service: "User Service",
        data: {
            id: 1,
            name: "Vivek Jadhav",
            email: "vivek@example.com"
        }
    });
});

app.listen(PORT, () => {
    console.log(`User Service running on port ${PORT}`);
});