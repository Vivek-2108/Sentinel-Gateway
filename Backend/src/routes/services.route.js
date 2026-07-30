const express = require("express");

const router = express.Router();

const { serviceRegistry } = require("../router");

router.get("/", (req, res) => {

    res.json(
        serviceRegistry.getAllServices()
    );

});

module.exports = router;