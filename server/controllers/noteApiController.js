import db from "../config/db.js";
import {
  noteSchema,
  updateNoteSchema,
  deleteNoteSchema,
} from "../../shared/index.js";

export async function listNotes(req, res) {
  const userId = req.user?.id;

  const result = await db.query(
    "SELECT * FROM notes WHERE id_user = $1 ORDER BY updated_at DESC, created_at DESC",
    [userId]
  );

  const formattedNotes = result.rows.map((note) => ({
    id: note.id,
    title: note.title,
    content: note.text,
    createdAt: note.created_at,
    updatedAt: note.updated_at,
  }));

  return res.status(200).json({
    success: true,
    data: formattedNotes,
  });
}

export async function createNote(req, res) {
  const userId = req.user?.id;

  const verifiedResult = noteSchema.safeParse(req.body);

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
    "INSERT INTO notes (id_user, title, text) VALUES ($1, $2, $3) RETURNING *",
    [userId, title, content]
  );

  if (!result.rowCount) {
    console.log("Error adding the note to the database");
    return res.status(400).json({
      success: false,
      message: "Error adding the note!",
      errors: { root: "Database insertion failed" },
    });
  }

  const note = result.rows[0];

  const formattedNote = {
    id: note.id,
    title: note.title,
    content: note.text,
    createdAt: note.created_at,
    updatedAt: note.updated_at,
  };

  return res.status(201).json({
    success: true,
    message: "Note added",
    data: formattedNote,
  });
}

export async function updateNote(req, res) {
  const userId = req.user?.id;

  const verifiedResult = updateNoteSchema.safeParse({
    noteId: req.params.id,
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

  const { noteId, title, content } = verifiedResult.data;

  const result = await db.query(
    "UPDATE notes SET title = $1, text = $2 WHERE id = $3 AND id_user = $4 RETURNING *",
    [title, content, noteId, userId]
  );

  if (!result.rowCount) {
    console.log("Note not found or does not belong to the user:", noteId);
    return res.status(404).json({
      success: false,
      message: "Note not found!",
      errors: { root: "Note not found or does not belong to the user" },
    });
  }

  const note = result.rows[0];

  const formattedNote = {
    id: note.id,
    title: note.title,
    content: note.text,
    createdAt: note.created_at,
    updatedAt: note.updated_at,
  };

  return res.status(200).json({
    success: true,
    message: "Note updated",
    data: formattedNote,
  });
}

export async function deleteNote(req, res) {
  const userId = req.user?.id;

  const verifiedResult = deleteNoteSchema.safeParse({
    noteId: req.params.id,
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

  const { noteId } = verifiedResult.data;

  const result = await db.query(
    "DELETE FROM notes WHERE id = $1 AND id_user = $2",
    [noteId, userId]
  );

  if (!result.rowCount) {
    console.log("Note not found or does not belong to the user:", noteId);
    return res.status(404).json({
      success: false,
      message: "Note not found!",
      errors: { root: "Note not found or does not belong to the user" },
    });
  }

  return res.status(200).json({
    success: true,
    message: "Note deleted",
  });
}
