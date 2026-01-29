require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const helmet = require("helmet");
const cors = require("cors");
const compression = require("compression");
const path = require("path");
const { v4: uuidv4 } = require("uuid");
const cluster = require("cluster");
const os = require("os");

// Core modules
const connectDB = require("./config/database");
const { errorHandler } = require("./middleware/error");

// Load models first to ensure schemas are registered
const User = require("./models/User");
const Blog = require("./models/Blog");
const Prompt = require("./models/Prompt");

// Routes
const authRoutes = require("./routes/auth");
const blogRoutes = require("./routes/blog");
const newsRoutes = require("./routes/news");
const promptRoutes = require("./routes/prompt");

const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || "development";

// --- ENVIRONMENT VALIDATION ---
const requiredEnvVars = ["MONGODB_URI", "JWT_SECRET"];
const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  console.error(`Missing required environment variables: ${missingEnvVars.join(", ")}`);
  process.exit(1);
}

const app = express();

// --- MIDDLEWARE STACK ---

// Security & Performance
app.use((req, res, next) => {
  req.id = uuidv4();
  res.setHeader("X-Request-Id", req.id);
  next();
});
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.ckeditor.com", "https://cdn.tailwindcss.com", "https://cdnjs.cloudflare.com"],
      scriptSrcAttr: ["'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://cdnjs.cloudflare.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "https://cdnjs.cloudflare.com"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://newsapi.org", "https://cdn.ckeditor.com"],
      frameSrc: ["'none'"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: [],
    },
  },
}));
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000",
  credentials: true
}));
app.use(compression());

// Body Parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// --- ROUTES ---

// Health/Info Check
const getInfo = (req, res) => {
  res.status(200).json({
    status: "success",
    data: {
      app: "Blogging Platform API",
      version: "1.0.0",
      timestamp: new Date().toISOString(),
      uptime: `${Math.floor(process.uptime())}s`,
      environment: NODE_ENV,
      system: {
        platform: process.platform,
        nodeVersion: process.version,
        memoryUsage: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`,
        cluster: cluster.isPrimary ? "primary" : "worker"
      }
    }
  });
};

app.get("/api/info", getInfo);
app.get("/api/v1/info", getInfo);

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/v1/blogs", blogRoutes);
app.use("/api/news", newsRoutes);
app.use("/api/v1/news", newsRoutes);
app.use("/api/prompts", promptRoutes);
app.use("/api/v1/prompts", promptRoutes);

// Static Files
app.use(express.static(path.join(__dirname, "public")));

// SPA Handler
app.use((req, res) => {
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({
      status: "error",
      message: "API endpoint not found"
    });
  }
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Global Error Handler
app.use(errorHandler);

// --- SERVER STARTUP ---

const startServer = async () => {
  try {
    // Connect to Database
    await connectDB();

    // Ensure all indexes are created
    console.log('Creating database indexes...');
    await Promise.all([
      Blog.syncIndexes(),
      User.syncIndexes(),
      Prompt.syncIndexes()
    ]);
    console.log('Database indexes created successfully');

    const server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT} in ${NODE_ENV} mode`);
    });

    // Graceful Shutdown
    const shutdown = async (signal) => {
      console.log(`${signal} received. Shutting down...`);
      server.close(async () => {
        try {
          await mongoose.connection.close();
          console.log("Database connection closed");
          process.exit(0);
        } catch (err) {
          console.error("Error during database disconnection:", err);
          process.exit(1);
        }
      });
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));

  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

if (process.env.NODE_ENV !== "test") {
  startServer();
}

module.exports = app;
