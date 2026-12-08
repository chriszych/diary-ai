import { z } from "zod";

export const noteSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Note title is required")
    .max(100, "Note title is too long"),
  content: z
    .string()
    .trim()
    .min(1, "Note content is required")
    .max(2000, "Note content is too long"),
});

export const updateNoteSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Note title is required")
    .max(100, "Note title is too long"),
  content: z
    .string()
    .trim()
    .min(1, "Note content is required")
    .max(2000, "Note content is too long"),
  noteId: z.coerce
  .number()
  .int()
  .positive("Invalid note ID"),
});

export const deleteNoteSchema = z.object({
  noteId: z.coerce
  .number()
  .int()
  .positive("Invalid note ID"),
});