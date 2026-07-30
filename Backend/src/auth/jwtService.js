const jwt = require("jsonwebtoken");
const env = require("../config/env");

class JwtService {

    verify(token) {

        return jwt.verify(
            token,
            env.JWT_SECRET
        );

    }

}

module.exports = new JwtService();