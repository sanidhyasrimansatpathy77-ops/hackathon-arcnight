import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name too long"),
  email: z
    .string()
    .email("Invalid email address"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(100),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const quizGenerateSchema = z.object({
  noteId: z.string().uuid().optional(),
  topic: z.string().max(200).optional(),
  questionCount: z.number().int().min(1).max(20).default(5),
});

export const chatSchema = z.object({
  message: z.string().min(1, "Message is required").max(2000),
  noteId: z.string().uuid().optional(),
});

export const quizSubmitSchema = z.object({
  answers: z.record(z.string(), z.string()),
  timeTaken: z.number().int().optional(),
});
