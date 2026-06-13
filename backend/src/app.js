import express from "express";
import cors from "cors";
import passport from "./services/google.auth.js";
import { authRouter } from "./routes/auth.routes.js";
import { notesRouter } from "./routes/notes.routes.js";
import { quizRouter } from "./routes/quiz.routes.js";
import { progressRouter } from "./routes/progress.routes.js";
import { chatRouter } from "./routes/chat.routes.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(passport.initialize());
app.use("/uploads", express.static("uploads"));

app.use("/api/auth", authRouter);
app.use("/api/notes", notesRouter);
app.use("/api/quiz", quizRouter);
app.use("/api/progress", progressRouter);
app.use("/api/chat", chatRouter);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

export default app;
