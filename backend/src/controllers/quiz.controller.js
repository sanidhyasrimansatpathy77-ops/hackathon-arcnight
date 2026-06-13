import prisma from "../db/prisma.js";
import { generateQuiz, generateFlashcards } from "../services/ai.service.js";

export const createQuiz = async (req, res) => {
  try {
    const { noteId, topic, questionCount = 5 } = req.body;

    let content = "";
    if (noteId) {
      const note = await prisma.note.findFirst({
        where: { id: noteId, userId: req.userId },
      });
      if (!note) return res.status(404).json({ error: "Note not found" });
      content = note.content;
    }

    const quizData = await generateQuiz(content || topic, questionCount);

    const quiz = await prisma.quiz.create({
      data: {
        title: quizData.title || `Quiz on ${topic || "Notes"}`,
        noteId: noteId || null,
        userId: req.userId,
        questions: {
          create: quizData.questions.map((q) => ({
            question: q.question,
            options: JSON.stringify(q.options),
            answer: q.answer,
          })),
        },
      },
      include: { questions: true },
    });

    res.status(201).json(quiz);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getQuizzes = async (req, res) => {
  try {
    const quizzes = await prisma.quiz.findMany({
      where: { userId: req.userId },
      include: {
        questions: true,
        attempts: { take: 1, orderBy: { createdAt: "desc" } },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json(quizzes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getQuiz = async (req, res) => {
  try {
    const quiz = await prisma.quiz.findFirst({
      where: { id: req.params.id, userId: req.userId },
      include: { questions: true },
    });
    if (!quiz) return res.status(404).json({ error: "Quiz not found" });
    res.json(quiz);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const submitQuiz = async (req, res) => {
  try {
    const { answers, timeTaken } = req.body;
    const quiz = await prisma.quiz.findFirst({
      where: { id: req.params.id, userId: req.userId },
      include: { questions: true },
    });
    if (!quiz) return res.status(404).json({ error: "Quiz not found" });

    let correct = 0;
    quiz.questions.forEach((q) => {
      if (answers[q.id] === q.answer) correct++;
    });

    const total = quiz.questions.length;
    const wrong = total - correct;

    const attempt = await prisma.quizAttempt.create({
      data: {
        score: Math.round((correct / total) * 100),
        correct,
        wrong,
        total,
        timeTaken: timeTaken || null,
        quizId: quiz.id,
        userId: req.userId,
      },
    });

    res.json(attempt);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getAttempts = async (req, res) => {
  try {
    const attempts = await prisma.quizAttempt.findMany({
      where: { quizId: req.params.id, userId: req.userId },
      orderBy: { createdAt: "desc" },
    });
    res.json(attempts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getFlashcards = async (req, res) => {
  try {
    const { noteId, topic, count = 10 } = req.body;

    let content = "";
    if (noteId) {
      const note = await prisma.note.findFirst({
        where: { id: noteId, userId: req.userId },
      });
      if (!note) return res.status(404).json({ error: "Note not found" });
      content = note.content;
    }

    const flashcards = await generateFlashcards(
      content || topic || "general",
      count
    );
    res.json(flashcards);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
