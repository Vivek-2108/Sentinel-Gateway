const express = require("express");

const router = express.Router();

router.get("/", (req, res)=>{
    res.status(200).json({
        success: true,
        gateway: "Sentinel Gateway",
        status: "healthy",
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        requiestID: req.requestId
    });

});

module.exports = router;