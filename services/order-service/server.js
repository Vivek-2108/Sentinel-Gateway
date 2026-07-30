const express = require("express");

const app = express();

const PORT = 5003;

app.use(express.json());

app.get("/", (req, res) => {
    res.status(200).json({
        service: "Order Service",
        message: "Order Service Running"
    });
});

app.get("/health", (req, res) => {

    res.status(200).json({
        status: "UP",
        service: "Order Service",
        timestamp: new Date().toISOString()
    });

});

app.get("/orders", (req, res) => {

    res.status(200).json({
        success: true,
        service: "Order Service",
        orders: [
            {
                orderId: "ORD-1001",
                product: "Laptop",
                quantity: 1,
                status: "Delivered"
            },
            {
                orderId: "ORD-1002",
                product: "Keyboard",
                quantity: 2,
                status: "Shipped"
            }
        ]
    });

});

app.get("/orders/:id", (req, res) => {

    const { id } = req.params;

    res.status(200).json({
        success: true,
        service: "Order Service",
        order: {
            orderId: id,
            product: "Laptop",
            quantity: 1,
            status: "Delivered"
        }
    });

});

app.listen(PORT, () => {
    console.log(`Order Service running on port ${PORT}`);
});