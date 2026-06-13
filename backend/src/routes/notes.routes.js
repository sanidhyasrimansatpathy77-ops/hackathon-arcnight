import { Router } from "express";
import multer from "multer";
import { authenticate } from "../middleware/auth.js";
import {
  uploadNote,
  getNotes,
  getNote,
  deleteNote,
} from "../controllers/notes.controller.js";

export const notesRouter = Router();

const storage = multer.diskStorage({
  destination: "uploads",
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = [
      "application/pdf",
      "text/plain",
      "text/markdown",
    ];
    if (allowed.includes(file.mimetype) || file.originalname.endsWith(".md")) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF, TXT, and Markdown files are allowed"));
    }
  },
});

notesRouter.use(authenticate);
notesRouter.post("/upload", upload.single("file"), uploadNote);
notesRouter.get("/", getNotes);
notesRouter.get("/:id", getNote);
notesRouter.delete("/:id", deleteNote);
