import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { chatSchema } from "../utils/validation.js";
import { sendMessage, getChatHistory, searchNotes } from "../controllers/chat.controller.js";

export const chatRouter = Router();

chatRouter.use(authenticate);
chatRouter.post("/message", validate(chatSchema), sendMessage);
chatRouter.get("/history", getChatHistory);
chatRouter.get("/search", searchNotes);
