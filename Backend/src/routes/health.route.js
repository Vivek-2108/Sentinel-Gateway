const express = require("express");

const router = express.Router();

router.get("/", (req, res)=>{
    res.status(200).json({
        success: true,
        gateway: "Sentinel Gateway",
        status: "healthy",
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });

});

module.exports = router;