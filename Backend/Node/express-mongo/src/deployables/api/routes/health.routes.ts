import { Router } from 'express';
import HttpResponse from '@/utils/http-response';
import { DateUtil } from '@/utils/date.util';

const router = Router();

/**
 * GET /health
 * Health check endpoint
 */
router.get('/', (_req, res) => {
  HttpResponse.ok(res, 'Service is healthy', {
    status: 'UP',
    timestamp: DateUtil.now().toISOString(),
    uptime: process.uptime(),
  });
});

export default router;
