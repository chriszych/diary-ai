import { z } from "zod";

export const entrySchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Entry title is required")
    .max(100, "Entry title is too long"),
  content: z
    .string()
    .trim()
    .min(1, "Entry content is required")
    .max(2000, "Entry content is too long"),
});

export const updateEntrySchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Entry title is required")
    .max(100, "Entry title is too long"),
  content: z
    .string()
    .trim()
    .min(1, "Entry content is required")
    .max(2000, "Entry content is too long"),
  entryId: z.coerce
  .number()
  .int()
  .positive("Invalid entry ID"),
});

export const deleteEntrySchema = z.object({
  entryId: z.coerce
  .number()
  .int()
  .positive("Invalid entry ID"),
});