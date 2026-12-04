import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { register, login, logout, me } from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
export const authRouter = Router();
const limit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    error: {
      code: "RATE_LIMITED",
      message: "Too many login attempts. Please try again later.",
    },
  },
});
authRouter.post("/register", limit, register);
authRouter.post("/login", limit, login);
authRouter.post("/logout", logout);
authRouter.get("/me", authenticate, me);
