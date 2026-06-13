import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { quizGenerateSchema, quizSubmitSchema } from "../utils/validation.js";
import {
  createQuiz,
  getQuizzes,
  getQuiz,
  submitQuiz,
  getAttempts,
  getFlashcards,
} from "../controllers/quiz.controller.js";

export const quizRouter = Router();

quizRouter.use(authenticate);
quizRouter.post("/generate", validate(quizGenerateSchema), createQuiz);
quizRouter.get("/", getQuizzes);
quizRouter.get("/:id", getQuiz);
quizRouter.post("/:id/submit", validate(quizSubmitSchema), submitQuiz);
quizRouter.get("/:id/attempts", getAttempts);
quizRouter.post("/flashcards/generate", getFlashcards);
