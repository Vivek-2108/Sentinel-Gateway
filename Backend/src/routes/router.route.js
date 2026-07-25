const express = require("express");

const router = express.Router();

const { routerEngine } = require("../router");

router.get("/*splat", (req,res)=>{

    const service = routerEngine.findService(req.path);

    if(!service){
        return res.status(404).json({
            success: false,
            message: "No matching service found"
        });
    }

    res.status(200).json({
        success: true,
        service
    });

});

module.exports = router;



/*One More Improvement (Important)

I would not expose router.route.js in production.

It exists only for learning and testing.

Once the proxy is implemented, you'll remove it.

*/