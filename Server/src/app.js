import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();

// Trust the first reverse-proxy hop (Render/Vercel) so HTTPS protocol & secure cookies resolve accurately.
app.set("trust proxy", 1);

const normalizeOrigin = (value) => value.trim().replace(/\/+$/, "");

const allowedOrigins = (process.env.CORS_ORIGIN || "")
    .split(",")
    .map(normalizeOrigin)
    .filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(normalizeOrigin(origin))) {
            return callback(null, true);
        }
        return callback(null, false);
    },
    credentials: true, // cookies ke liye zaroori hai
}));

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));
app.use(cookieParser());


//  --------------- health check endpoints ----------------
const healthCheckHandler = (req, res) => {
  res.status(200).json({
    success: true,
    status: "ok",
    message: "Lynx News Server is active and healthy",
    timestamp: new Date().toISOString(),
    uptime: `${Math.floor(process.uptime())}s`,
    environment: process.env.NODE_ENV || "development",
  });
};

app.get("/", healthCheckHandler);
app.get("/health", healthCheckHandler);
app.get("/api/v1/health", healthCheckHandler);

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