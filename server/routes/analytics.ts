import { Router } from 'express';
import { filtersSchema, assistantQuerySchema } from '../validators/schemas.ts';
import { asyncHandler } from '../middleware/errorHandler.ts';
import { authenticate } from '../middleware/auth.ts';
import * as analytics from '../services/analyticsService.ts';
import * as assistant from '../services/assistantService.ts';

const router = Router();
router.use(authenticate);

router.get('/analytics/dashboard', asyncHandler(async (req, res) => res.json(await analytics.getDashboard(filtersSchema.parse(req.query)))));
router.get('/analytics/doctors', asyncHandler(async (_req, res) => res.json(await analytics.getDoctors())));
router.post('/assistant/query', asyncHandler(async (req, res) => res.json(await assistant.ask(assistantQuerySchema.parse(req.body)))));

export default router;
