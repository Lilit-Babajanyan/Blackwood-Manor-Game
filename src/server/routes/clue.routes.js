import { Router } from "express";
import { list, discover } from "../controllers/clue.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
export const clueRouter = Router();
clueRouter.use(authenticate);
clueRouter.get("/", list);
clueRouter.post("/", discover);
