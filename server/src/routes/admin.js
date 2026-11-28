import { Router } from 'express';
import { getUsageStats, listStudents } from '../controllers/adminController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole('admin'));
router.get('/stats', getUsageStats);
router.get('/users', listStudents);

export default router;
