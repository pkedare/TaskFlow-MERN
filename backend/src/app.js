const cookieParser = require("cookie-parser");
const express = require("express");
const cors = require("cors");
const config = require("./config/env");

const authRoutes = require("../routes/authRoutes");
const taskRoutes = require("../routes/taskRoutes");


const app = express();

// CORS
app.use(
  cors({
    origin: config.clientUrl,
    credentials: true,
  })
);

// Middleware
app.use(express.json());
app.use(cookieParser());

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "Server is running",
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

module.exports = app;
