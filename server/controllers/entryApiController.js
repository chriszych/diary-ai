import db from "../config/db.js";
import {
  entrySchema,
  updateEntrySchema,
  deleteEntrySchema,
} from "../../shared/index.js";

export async function listEntries(req, res) {
  const userId = req.user?.id;

  const result = await db.query(
    // "SELECT * FROM entries WHERE id_user = $1 ORDER BY updated_at DESC, created_at DESC",
    "SELECT * FROM entries WHERE id_user = $1 ORDER BY created_at DESC",
    [userId]
  );

  const formattedEntries = result.rows.map((entry) => ({
    id: entry.id,
    title: entry.title,
    content: entry.text,
    createdAt: entry.created_at,
    updatedAt: entry.updated_at,
  }));

  return res.status(200).json({
    success: true,
    data: formattedEntries,
  });
}

export async function createEntry(req, res) {
  const userId = req.user?.id;

  const verifiedResult = entrySchema.safeParse(req.body);

  if (!verifiedResult.success) {
    const { fieldErrors } = z.flattenError(verifiedResult.error);
    console.log("Validation error:", fieldErrors);
    return res.status(400).json({
      success: false,
      message: "Validation error",
      errors: fieldErrors,
    });
  }

  const { title, content } = verifiedResult.data;

  const result = await db.query(
    "INSERT INTO entries (id_user, title, text) VALUES ($1, $2, $3) RETURNING *",
    [userId, title, content]
  );

  if (!result.rowCount) {
    console.log("Error adding entry to the database");
    return res.status(400).json({
      success: false,
      message: "Error adding the entry!",
      errors: { root: "Database insertion failed" },
    });
  }

  const entry = result.rows[0];

  const formattedEntry = {
    id: entry.id,
    title: entry.title,
    content: entry.text,
    createdAt: entry.created_at,
    updatedAt: entry.updated_at,
  };

  return res.status(201).json({
    success: true,
    message: "Entry added",
    data: formattedEntry,
  });
}

export async function updateEntry(req, res) {
  const userId = req.user?.id;

  const verifiedResult = updateEntrySchema.safeParse({
    entryId: req.params.id,
    title: req.body.title,
    content: req.body.content,
  });

  if (!verifiedResult.success) {
    const { fieldErrors } = z.flattenError(verifiedResult.error);
    console.log("Validation error:", fieldErrors);
    return res.status(400).json({
      success: false,
      message: "Validation error",
      errors: fieldErrors,
    });
  }

  const { entryId, title, content } = verifiedResult.data;

  const result = await db.query(
    "UPDATE entries SET title = $1, text = $2 WHERE id = $3 AND id_user = $4 RETURNING *",
    [title, content, entryId, userId]
  );

  if (!result.rowCount) {
    console.log("Entry not found or does not belong to the user:", entryId);
    return res.status(404).json({
      success: false,
      message: "Entry not found!",
      errors: { root: "Entry not found or does not belong to the user" },
    });
  }

  const entry = result.rows[0];

  const formattedEntry = {
    id: entry.id,
    title: entry.title,
    content: entry.text,
    createdAt: entry.created_at,
    updatedAt: entry.updated_at,
  };

  return res.status(200).json({
    success: true,
    message: "Entry updated",
    data: formattedEntry,
  });
}

export async function deleteEntry(req, res) {
  const userId = req.user?.id;

  const verifiedResult = deleteEntrySchema.safeParse({
    entryId: req.params.id,
  });

  if (!verifiedResult.success) {
    const { fieldErrors } = z.flattenError(verifiedResult.error);
    console.log("Validation error:", fieldErrors);
    return res.status(400).json({
      success: false,
      message: "Validation error",
      errors: fieldErrors,
    });
  }

  const { entryId } = verifiedResult.data;

  const result = await db.query(
    "DELETE FROM entries WHERE id = $1 AND id_user = $2",
    [entryId, userId]
  );

  if (!result.rowCount) {
    console.log("Entry not found or does not belong to the user:", entryId);
    return res.status(404).json({
      success: false,
      message: "Entry not found!",
      errors: { root: "Entry not found or does not belong to the user" },
    });
  }

  return res.status(200).json({
    success: true,
    message: "Entry deleted",
  });
}
