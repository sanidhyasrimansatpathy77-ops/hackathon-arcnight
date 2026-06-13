import prisma from "../db/prisma.js";
import { generateLearningPath } from "../services/ai.service.js";

export const getDashboard = async (req, res) => {
  try {
    const [notesCount, quizzesCount, attempts, recentActivity] =
      await Promise.all([
        prisma.note.count({ where: { userId: req.userId } }),
        prisma.quiz.count({ where: { userId: req.userId } }),
        prisma.quizAttempt.findMany({
          where: { userId: req.userId },
          orderBy: { createdAt: "desc" },
          take: 10,
          include: { quiz: { select: { title: true } } },
        }),
        prisma.quizAttempt.count({
          where: { userId: req.userId, createdAt: { gte: new Date(Date.now() - 7 * 86400000) } },
        }),
      ]);

    const avgScore =
      attempts.length > 0
        ? Math.round(
            attempts.reduce((sum, a) => sum + a.score, 0) / attempts.length
          )
        : 0;

    res.json({
      notesCount,
      quizzesCount,
      totalAttempts: attempts.length,
      recentActivity,
      avgScore,
      attempts,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getLearningPath = async (req, res) => {
  try {
    let path = await prisma.learningPath.findFirst({
      where: { userId: req.userId },
      orderBy: { createdAt: "desc" },
    });

    if (!path) {
      const attempts = await prisma.quizAttempt.findMany({
        where: { userId: req.userId },
        include: { quiz: { include: { questions: true } } },
      });

      const weakTopics = [];
      attempts.forEach((a) => {
        if (a.score < 60) {
          weakTopics.push(a.quiz.title);
        }
      });

      const analysis = await generateLearningPath(weakTopics);
      path = await prisma.learningPath.create({
        data: {
          topics: analysis.topics || "General review",
          analysis: analysis.analysis || "",
          weakAreas: JSON.stringify(weakTopics),
          userId: req.userId,
        },
      });
    }

    res.json(path);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateLearningPath = async (req, res) => {
  try {
    const { topics, analysis } = req.body;
    const path = await prisma.learningPath.updateMany({
      where: { userId: req.userId },
      data: { topics, analysis },
    });
    res.json(path);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
