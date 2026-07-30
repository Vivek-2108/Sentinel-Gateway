module.exports = [

    {
        path: "/health",
        auth: false
    },

    {
        path: "/login",
        auth: false
    },

    {
        path: "/register",
        auth: false
    },

    {
        path: "/users",
        auth: true
    },

    {
        path: "/payments",
        auth: true
    },

    {
        path: "/orders",
        auth: true
    }

];