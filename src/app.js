import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();

// basic configurations

app.use(express.json({ limit: "16kb" })); // this is to parse the incoming JSON correctly
app.use(express.urlencoded({ extended: "true", limit: "16kb" })); // this is to parse the incoming data in urlencoded format correctly
app.use(express.static("public"));
app.use(cookieParser());

// CORS config

app.use(
    cors({
        origin: process.env.CORS_ORIGIN?.split(",") || "http://localhost:5173",
        credentials: true,
        methods: ["GET", "POST", "DELETE", "PATCH", "PUT"],
        allowedHeaders: ["Authorization", "Content-Type"],
    }),
);

//importing routes

import healthCheckRouter from "./routes/healthCheck.routes.js";
import authRouter from "./routes/auth.routes.js";
import projectRouter from "./routes/project.routes.js";

app.use("/api/v1/healthcheck", healthCheckRouter);
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/projects", projectRouter);

app.get("/", (req, res) => {
    res.send("Hhehehehehe");
});

// app.use((err, req, res, next) => {
//     const statusCode = err.statusCode || 500;
//     res.status(statusCode).json({
//         success: false,
//         statusCode,
//         msg: err.msg || err.message || "Something went wrong",
//         errors: err.errors || [],
//     });
// });

export default app;
