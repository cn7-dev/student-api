import express from "express";
import auth from "./middleware/authMiddleware.js";
import authRoutes from "./routes/authRoutes.js";
import students from "./routes/studentRoutes.js";
const app = express.Router();
app.use("/api/auth", authRoutes);
app.use("/api/students", auth, students);
export default app;
