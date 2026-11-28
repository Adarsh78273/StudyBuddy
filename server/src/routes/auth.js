import { Router } from 'express';
import { currentUser, login, register } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { createRateLimiter } from '../middleware/rateLimit.js';

const router = Router();
const authRateLimit = createRateLimiter({ limit: 10, windowMs: 15 * 60 * 1000, keyPrefix: 'auth' });

router.post('/register', authRateLimit, register);
router.post('/login', authRateLimit, login);
router.get('/me', requireAuth, currentUser);

export default router;
