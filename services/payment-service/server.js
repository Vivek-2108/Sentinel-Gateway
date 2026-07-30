const express = require("express");

const app = express();

const PORT = 5002;

app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        service: "Payment Service",
        message: "Payment Service Running"
    });
});

app.get("/health", (req, res) => {
    res.status(200).json({
        status: "UP",
        service: "Payment Service",
        timestamp: new Date().toISOString()
    });
});

app.get("/transactions", (req, res) => {
    res.status(200).json({
        success: true,
        service: "Payment Service",
        transactions: [
            {
                id: 101,
                amount: 1200,
                status: "SUCCESS"
            },
            {
                id: 102,
                amount: 850,
                status: "PENDING"
            }
        ]
    });
});

app.post("/pay", (req, res) => {

    const { amount } = req.body;

    res.status(201).json({
        success: true,
        message: "Payment Processed Successfully",
        payment: {
            transactionId: Date.now(),
            amount,
            status: "SUCCESS"
        }
    });

});

app.listen(PORT, () => {
    console.log(`Payment Service running on port ${PORT}`);
});
