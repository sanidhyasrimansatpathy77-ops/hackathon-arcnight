import prisma from "../db/prisma.js";
import { chatWithNotes } from "../services/ai.service.js";

export const sendMessage = async (req, res) => {
  try {
    const { message, noteId } = req.body;
    if (!message) return res.status(400).json({ error: "Message required" });

    let context = "";
    if (noteId) {
      const note = await prisma.note.findFirst({
        where: { id: noteId, userId: req.userId },
      });
      if (note) context = note.content;
    }

    const response = await chatWithNotes(message, context);

    const chat = await prisma.chat.create({
      data: {
        message,
        response,
        noteId: noteId || null,
        userId: req.userId,
      },
    });

    res.json(chat);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getChatHistory = async (req, res) => {
  try {
    const chats = await prisma.chat.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    res.json(chats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const searchNotes = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ error: "Query required" });

    const notes = await prisma.note.findMany({
      where: {
        userId: req.userId,
        content: { contains: q, mode: "insensitive" },
      },
      select: { id: true, title: true, createdAt: true },
    });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
