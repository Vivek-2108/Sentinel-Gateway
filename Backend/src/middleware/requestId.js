const { v4: uuidv4 } = require('uuid');

function requestId(req, res, next) {
    const id = uuidv4();
    req.requestId = id; //why to store in req Because every middleware after this can access it. No duplication

    res.setHeader('X-Request-ID', id);
    next();
}

module.exports = requestId;