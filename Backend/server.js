//db connection and server starting
const mongoose = require("mongoose");

const  app = require("./src/app");

const PORT = process.env.PORT || 3000;

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDb Connected Sucessfully`);
    } catch (error) {
        console.log(error);
    }
}
app.listen(PORT,async()=>{
    console.log("Connecting....");
    await connectDB();
    console.log(`Server started on port ${PORT}`);
})


