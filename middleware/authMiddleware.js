import jwt from "jsonwebtoken";
import { createHmac, randomBytes } from "node:crypto";
import { fail } from "../db.js";
const secret =
  process.env.JWT_SECRET ||
  (process.env.BLOB_READ_WRITE_TOKEN
    ? createHmac("sha256", process.env.BLOB_READ_WRITE_TOKEN)
        .update("student-auth")
        .digest("hex")
    : !process.env.VERCEL
      ? randomBytes(32).toString("hex")
      : null);
export function tokens(sub) {
  if (!secret) fail(503, "JWT secret required");
  return {
    success: true,
    token: jwt.sign({ sub, kind: "access" }, secret, { expiresIn: "7d" }),
    refreshToken: jwt.sign({ sub, kind: "refresh" }, secret, {
      expiresIn: "30d",
    }),
  };
}
export function verify(token, kind) {
  try {
    const payload = jwt.verify(token, secret, { algorithms: ["HS256"] });
    if (payload.kind === kind) return payload.sub;
  } catch {}
  fail(401, "Sign in again");
}
export default function auth(req, res, next) {
  req.owner = verify(
    req.get("Authorization")?.replace(/^Bearer /, ""),
    "access",
  );
  next();
}
