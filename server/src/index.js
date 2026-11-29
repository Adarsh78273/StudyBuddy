import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './routes/auth.js';
import noteRoutes from './routes/notes.js';
import aiRoutes from './routes/ai.js';
import adminRoutes from './routes/admin.js';
import { apiRateLimit } from './middleware/rateLimit.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();
const port = Number(process.env.PORT) || 5000;
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map((origin) => origin.trim());

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: (origin, callback) => {
  if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
  callback(new Error('This browser origin is not allowed by the StudyBuddy API.'));
} }));
app.use(express.json({ limit: '1mb' }));
app.use('/api', apiRateLimit);

app.get('/api/health', (_request, response) => response.json({ status: 'ok', service: 'studybuddy-api' }));
app.use('/api/auth', authRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/admin', adminRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  const required = ['MONGODB_URI', 'JWT_SECRET'];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  if (process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET must contain at least 32 characters.');
  await mongoose.connect(process.env.MONGODB_URI);
  app.listen(port, () => console.log(`StudyBuddy API listening on port ${port}`));
}

startServer().catch((error) => {
  console.error('Could not start StudyBuddy API:', error.message);
  process.exitCode = 1;
});
