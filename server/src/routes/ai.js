import { Router } from 'express';
import { generateStudyMaterial, getAIHistory } from '../controllers/aiController.js';
import { requireAuth } from '../middleware/auth.js';
import { aiRateLimit } from '../middleware/rateLimit.js';

const router = Router();
router.use(requireAuth);
router.get('/history', getAIHistory);
router.post('/:type', aiRateLimit, generateStudyMaterial);

export default router;
