function logger(req,res,next){
    const start=Date.now();

    res.on("finish",()=>{
        const duration= Date.now - start;

        console.log(
            `[${new Date().toISOString()}] ` +
             `${req.method} ${req.url} |` +
             `${res.statusCode} |` +
             `${duration}ms |` +
             `${req.ip} |` +
             `${req.requestId}`
        );
    });
    next();
}

module.exports=logger;



/*
get log of every req and res after response is sent:
Timestamp, Method, Path, Status, Response Time, Request ID, IP
*/ 