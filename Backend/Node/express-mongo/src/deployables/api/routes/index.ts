import { Express } from 'express';
import healthRoutes from './health.routes';
import authRoutes from './auth.routes';
import logger from '@/utils/logger';

/**
 * Register all application routes
 *
 * @param app - Express application instance
 * @param prefix - API route prefix (default: /api/v1)
 */
const registerRoutes = (app: Express, prefix: string = '/api/v1') => {
  // Health check routes (public)
  app.use(`${prefix}/health`, healthRoutes);

  // Auth routes
  app.use(`${prefix}/auth`, authRoutes);

  logger.info(`Routes registered under prefix: ${prefix}`);
};

export default registerRoutes;
