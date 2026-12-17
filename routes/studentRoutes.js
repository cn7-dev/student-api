import express from "express";
import { body, query, validationResult } from "express-validator";
import controller from "../controllers/students.js";
import { fail } from "../db.js";
const app = express.Router();
app.all(
  ["/", "/:id"],
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1, max: 100 }),
  query("search").optional().isString(),
  body("email").optional().isEmail(),
  body("marks").optional().isArray({ max: 50 }),
  body("isActive").optional().isBoolean({ strict: true }),
  async (req, res) => {
    if (!validationResult(req).isEmpty())
      fail(400, "Check email, marks and pagination");
    await controller(req, res);
  },
);
export default app;
