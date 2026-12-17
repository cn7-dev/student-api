import express from "express";
import { rateLimit } from "express-rate-limit";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { tokens, verify } from "../middleware/authMiddleware.js";
import { fail, id, transact } from "../db.js";
const User = mongoose.model(
  "User",
  new mongoose.Schema({
    _id: String,
    owner: { type: String, unique: true },
    hash: String,
  }),
);
const app = express.Router();
app.use(
  rateLimit({
    windowMs: 60000,
    limit: 60,
    message: { success: false, message: "Try again in a minute" },
  }),
);
app.post("/refresh", (req, res) =>
  res.json(tokens(verify(req.body?.refreshToken, "refresh"))),
);
app.post(["/register", "/login"], async (req, res) => {
  const email =
    typeof req.body?.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";
  const password = req.body?.password;
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 254 ||
    typeof password !== "string" ||
    password.length < 8 ||
    Buffer.byteLength(password) > 72
  )
    fail(400, "Enter an email and a password of 8–72 bytes");
  const register = req.path === "/register";
  const result = await transact(
    User,
    email,
    async (rows) => {
      if (register) {
        if (rows.length) fail(409, "Account already registered");
        return {
          create: true,
          data: { _id: id(), hash: await bcrypt.hash(password, 11) },
        };
      }
      if (!rows[0] || !(await bcrypt.compare(password, rows[0].hash)))
        fail(401, "Invalid email or password");
      return { data: rows[0] };
    },
    register,
  );
  res.status(register ? 201 : 200).json(tokens(result.data._id));
});
export default app;
