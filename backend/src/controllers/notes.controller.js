import prisma from "../db/prisma.js";
import { extractText } from "../utils/fileParser.js";
import { generateSummary } from "../services/ai.service.js";

export const uploadNote = async (req, res) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: "No file uploaded" });

    const content = await extractText(file.path, file.mimetype);

    const note = await prisma.note.create({
      data: {
        title: file.originalname,
        content,
        fileType: file.mimetype,
        filePath: file.path,
        userId: req.userId,
      },
    });

    let summary = null;
    try {
      const summaryText = await generateSummary(content);
      summary = await prisma.summary.create({
        data: {
          content: summaryText,
          noteId: note.id,
          userId: req.userId,
        },
      });
    } catch {
      // AI unavailable — return note without summary
    }

    res.status(201).json({ note, summary });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getNotes = async (req, res) => {
  try {
    const notes = await prisma.note.findMany({
      where: { userId: req.userId },
      include: { summary: true },
      orderBy: { createdAt: "desc" },
    });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getNote = async (req, res) => {
  try {
    const note = await prisma.note.findFirst({
      where: { id: req.params.id, userId: req.userId },
      include: { summary: true },
    });
    if (!note) return res.status(404).json({ error: "Note not found" });
    res.json(note);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const deleteNote = async (req, res) => {
  try {
    await prisma.note.deleteMany({
      where: { id: req.params.id, userId: req.userId },
    });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
