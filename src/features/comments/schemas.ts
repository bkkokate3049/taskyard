import { z } from "zod";

export const cardIdSchema = z.string().min(1);

export const addCommentSchema = z.object({
  cardId: cardIdSchema,
  body: z
    .string()
    .trim()
    .min(1, "Write a comment first")
    .max(1000, "Keep comments under 1000 characters"),
});

export const deleteCommentSchema = z.object({
  commentId: z.string().min(1),
});
