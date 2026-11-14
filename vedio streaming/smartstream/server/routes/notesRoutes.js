import express from 'express';
import {
  getNotes,
  createNote,
  updateNote,
  deleteNote
} from '../controllers/notesController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect); // All notes operations require authentication

router.route('/')
  .get(getNotes)
  .post(createNote);

router.route('/:id')
  .put(updateNote)
  .delete(deleteNote);

export default router;
