import express from "express";
import auth from "../middleware/auth.js";

import {
  listEntries,
  createEntry,
  updateEntry,
  deleteEntry,
} from "../controllers/entryApiController.js";

const router = express.Router();

router.get("/", auth, listEntries);
router.post("/", auth, createEntry);
router.put("/:id", auth, updateEntry);
router.delete("/:id", auth, deleteEntry);

export default router;