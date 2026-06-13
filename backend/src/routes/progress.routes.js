import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import {
  getDashboard,
  getLearningPath,
  updateLearningPath,
} from "../controllers/progress.controller.js";

export const progressRouter = Router();

progressRouter.use(authenticate);
progressRouter.get("/dashboard", getDashboard);
progressRouter.get("/learning-path", getLearningPath);
progressRouter.put("/learning-path", updateLearningPath);
