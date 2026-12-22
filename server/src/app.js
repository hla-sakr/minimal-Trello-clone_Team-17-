/* Configure the Express application and connect all the routes and middleware */

import express from "express";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import boardRoutes from "./routes/boardRoutes.js";
import workspaceRoutes from "./routes/workspaceRoutes.js";
import cardDetailsRoutes from "./routes/cardDetailsRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";

//Creates an Express application instance
import listRoutes from "./routes/listRoutes.js";
import searchRoutes from "./routes/searchRoutes.js";
import cardRoutes from "./routes/cardRoutes.js";

// ===== MEMBER 2 (Hla): NEW - notifications =====
import notificationRoutes from "./routes/notificationRoutes.js";
import swaggerUi from "swagger-ui-express";
import swaggerDocument from "./swagger.js";

// Creates an Express application instance
const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL
}));

// Parses incoming JSON requests
app.use(express.json());

// Check if the backend is running
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    data: "API is running"
  });
});

// Auth routes
app.use("/api/auth", authRoutes);

// Board routes
app.use("/api/boards", boardRoutes);
app.use("/api/workspaces", workspaceRoutes);

// User routes
app.use("/api/users", userRoutes);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
// Card details routes
app.use("/api", cardDetailsRoutes);

// Comment routes
app.use("/api", commentRoutes);

// List routes - Member 3
app.use("/api", listRoutes);

// Card routes - Member 4
app.use("/api", cardRoutes);

// Search routes
app.use("/api/search", searchRoutes);

// ===== MEMBER 2 (Hla): NEW - notifications =====
app.use("/api/notifications", notificationRoutes);


// 404 for unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "URL not found"
  });
});

// Error handler
//When a controller or middleware calls: next(err);
app.use((err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message;

  if (err.code === 11000) {
    status = 400;
    message = "Email already exists";
  }
  else if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  }
  else if (err.name === "CastError") {
    status = 400;
    message = "Invalid id";
  }

  if (status === 500) {
    console.error(err);
    message = "Server error";
  }

  res.status(status).json({
    success: false,
    message
  });
});


export default app;