import jwt from "jsonwebtoken";
import { signingSecret, cookieName, cookieOptions } from "../config/env.js";
const options = { issuer: "blackwood-manor", audience: "blackwood-game" };
export function createSession(res, user) {
  const token = jwt.sign({}, signingSecret(), {
    ...options,
    subject: String(user.id),
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    algorithm: "HS256",
  });
  const { exp } = jwt.decode(token);
  res.cookie(cookieName, token, {
    ...cookieOptions,
    maxAge: Math.max(0, exp * 1000 - Date.now()),
  });
}
export function verifySession(token) {
  return jwt.verify(token, signingSecret(), {
    ...options,
    algorithms: ["HS256"],
  });
}
export function clearSession(res) {
  res.clearCookie(cookieName, cookieOptions);
}
