import { Router } from 'express';
import { createNote, deleteNote, getNote, listNotes, updateNote } from '../controllers/notesController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);
router.route('/').get(listNotes).post(createNote);
router.route('/:id').get(getNote).patch(updateNote).delete(deleteNote);

export default router;
