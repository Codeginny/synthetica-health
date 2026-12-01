import path from 'node:path';
import dotenv from 'dotenv';
dotenv.config({ path: path.join(import.meta.dirname, '.env') });
import express from 'express';
import cors from 'cors';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.ts';
import authRoutes from './routes/auth.ts';
import analyticsRoutes from './routes/analytics.ts';

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000' }));
app.use(express.json({ limit: '50kb' }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api', authRoutes);
app.use('/api', analyticsRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

if (import.meta.main ?? process.argv[1] === import.meta.filename) {
  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => console.log(`Synthetica API en :${PORT}`));
}

export default app;
