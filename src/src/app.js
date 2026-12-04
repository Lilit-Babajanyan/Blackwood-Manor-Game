import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { trustedOrigins } from "./config/env.js";
import { authRouter } from "./routes/auth.routes.js";
import { clueRouter } from "./routes/clue.routes.js";
import { authenticate } from "./middlewares/auth.middleware.js";
import { protectMutation } from "./middlewares/csrf.middleware.js";
import { handleError } from "./middlewares/error.middleware.js";
import { evaluateTheory } from "./services/theory.service.js";
import { HttpError } from "./utils/errors.js";
export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  if (process.env.TRUST_PROXY === "1") app.set("trust proxy", 1);
  app.use(helmet());
  app.use(
    cors({
      credentials: true,
      origin(origin, done) {
        if (!origin || trustedOrigins.has(origin)) done(null, true);
        else done(new HttpError(403, "Origin not allowed.", "CSRF_REJECTED"));
      },
      allowedHeaders: ["Content-Type", "X-CSRF-Protection"],
      methods: ["GET", "POST"],
    }),
  );
  app.use(express.json({ limit: "12kb" }));
  app.use(cookieParser());
  app.use("/api", (_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });
  app.use("/api", protectMutation);
  app.use("/api/auth", authRouter);
  app.use("/api/clues", clueRouter);
  app.post("/api/theory", authenticate, (req, res) =>
    res.json(evaluateTheory(req.body)),
  );
  app.use((_req, _res, next) =>
    next(new HttpError(404, "Endpoint not found.", "NOT_FOUND")),
  );
  app.use(handleError);
  return app;
}
