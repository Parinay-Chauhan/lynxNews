import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();

app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true, // cookies ke liye zaroori hai
}));

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));
app.use(cookieParser());


//  ------------------- import routes ----------------------

import userRouter from "./routes/user.route.js"
import categoryRouter from "./routes/category.route.js";
import articleRouter from "./routes/article.route.js"

import { ErrorHandler } from "./middlewares/Error.middleware.js";




//  --------------- routes declaration --------------------

app.use("/api/v1/users", userRouter);
app.use("/api/v1/categories", categoryRouter);
app.use("/api/v1/articles", articleRouter);


// Global Error Handler Middleware
app.use(ErrorHandler);


export { app };