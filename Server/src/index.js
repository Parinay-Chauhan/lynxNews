// import dotenv from "dotenv";
import "dotenv/config";
import connectDB from "./db/index.js";
import { app } from "./app.js"


// Load environment variables from cwd and server directory
// dotenv.config();


connectDB().then(() => {
    app.listen(process.env.PORT || 8000, () => {
        console.log(`⚙️  Server is running on port at ${process.env.PORT || 8000}`);

    })
}).catch((error) => {
    console.log(`MongoDB connection fail !!!`, error);

})
