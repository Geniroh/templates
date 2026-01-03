import express, { Express } from 'express';
import cors from 'cors';
import { ConfigService } from '@/config-service';
import { loggerMiddleware } from '@/middleware/logger.middleware';
import { errorHandler } from '@/middleware/error.middleware';
import logger from '@/utils/logger';
import rateLimit from 'express-rate-limit';

const configService = ConfigService.getInstance();
const config = configService.config;

export abstract class BaseDeployable {
  protected server: Express;
  protected readonly port: number;

  protected constructor() {
    this.server = express();
    this.port = config.PORT;

    // Logger middleware (must be first to log all requests)
    this.server.use(loggerMiddleware);

    // CORS
    this.server.use(cors(configService.getCorsOptions()));

    // Body parsing
    this.server.use(express.json({ limit: '10mb' }));
    this.server.use(express.urlencoded({ limit: '10mb', extended: true }));

    const globalLimiter = rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100, // Limit each IP to 100 requests per window
      standardHeaders: true, // Return rate limit info in headers
      legacyHeaders: false,
      message: 'Too many requests from this IP, please try again later.',
      skip: (req) => {
        // Skip global limiter for auth routes (they have their own)
        return req.path.startsWith(`${config.API_PREFIX}/auth`);
      },
    });

    // 2. Define a stricter limiter for Auth (Login/Register)
    const authLimiter = rateLimit({
      windowMs: 60 * 60 * 1000, // 1 hour
      max: 10, // Only 10 failed attempts or requests per hour
      message: 'Too many login attempts, please try again in an hour.',
      skipSuccessfulRequests: true,
    });

    // 3. Apply global limiter to all /api routes
    this.server.use(config.API_PREFIX, globalLimiter);

    // Apply strict limiter specifically to auth routes if you want
    this.server.use(`${config.API_PREFIX}/auth`, authLimiter);

    // Setup routes (implemented by child classes)
    this.setupRoutes();

    // Error handlers
    this.server.use(errorHandler);
  }

  protected abstract setupRoutes(): void;

  async start(): Promise<void> {
    this.server.listen(this.port, () => {
      logger.info(`Server started on port ${this.port}`);
      logger.info(`Environment: ${config.NODE_ENV}`);
    });
  }

  async stop(): Promise<void> {
    // cleanup resources
  }
}
