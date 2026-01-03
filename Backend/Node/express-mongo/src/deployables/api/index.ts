import { BaseDeployable } from '../base-deployable';
import registerRoutes from '@/deployables/api/routes';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from '@/config/swagger.config';
import { ConfigService } from '@/config-service';

import logger from '@/utils/logger';
import { UserRepository } from '@/domain/user/repository/user.repository';
import { UserSessionRepository } from '@/domain/user/repository/user-session.repository';

const configService = ConfigService.getInstance();
const config = configService.config;

export class Api extends BaseDeployable {
  constructor() {
    super();
  }

  protected setupRoutes(): void {
    // Swagger UI setup
    this.server.use(
      '/api-docs',
      swaggerUi.serve,
      swaggerUi.setup(swaggerSpec, {
        explorer: true,
        customSiteTitle: 'API Docs',
      }),
    );

    // Swagger JSON endpoint
    this.server.get('/api-docs.json', (_req, res) => {
      res.setHeader('Content-Type', 'application/json');
      res.send(swaggerSpec);
    });

    // Register all application routes
    registerRoutes(this.server, config.API_PREFIX);
  }

  async start(): Promise<void> {
    await UserRepository.initialize();
    await UserSessionRepository.initialize();

    // Start the server
    await super.start();

    logger.info('API service started successfully');
    logger.info('\n📚 API Documentation:');
    logger.info(`   Swagger UI: http://localhost:${this.port}/api-docs`);
    logger.info(`   Swagger JSON: http://localhost:${this.port}/api-docs.json`);
  }
}
