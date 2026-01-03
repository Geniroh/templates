import { cleanEnv, port, str, url } from 'envalid';
import * as dotenv from 'dotenv';

dotenv.config();

export type CorsOptions = {
  origin:
    | string
    | string[]
    | boolean
    | ((
        origin: string | undefined,
        callback: (err: Error | null, allow?: boolean) => void,
      ) => void);
  methods: string[];
  allowedHeaders: string[];
  credentials: boolean;
  preflightContinue: boolean;
};

export class ConfigService {
  private static instance: ConfigService;
  readonly config;

  private constructor() {
    this.config = cleanEnv(process.env, {
      // Application
      NODE_ENV: str({
        choices: ['development', 'staging', 'production'],
        default: 'development',
      }),
      PORT: port({ default: 8000 }),
      API_PREFIX: str({ default: '/api' }),

      // Database
      MONGODB_URI: url({ default: 'mongodb://localhost:27017/test' }),

      // CORS
      CORS_ORIGIN: str({ default: '*' }),
      SERVICE_NAME: str({ default: 'app' }),
      SERVICE_MODE: str({ default: 'development' }),

      // JWT
      JWT_EXPIRES_IN: str({ default: '1d' }),
      REFRESH_TOKEN_EXPIRES_IN: str({ default: '7d' }),
      JWT_SECRET: str({ default: 'your_jwt_secret' }),
      REFRESH_TOKEN_SECRET: str({ default: 'your_refresh_token_secret' }),

      // Google OAuth
      GOOGLE_CLIENT_ID: str({ default: '' }),
      GOOGLE_CLIENT_SECRET: str({ default: '' }),
    });
  }

  static getInstance(): ConfigService {
    if (!ConfigService.instance) {
      ConfigService.instance = new ConfigService();
    }
    return ConfigService.instance;
  }

  isDevelopment(): boolean {
    return this.config.NODE_ENV === 'development';
  }

  isProduction(): boolean {
    return this.config.NODE_ENV === 'production';
  }

  isStaging(): boolean {
    return this.config.NODE_ENV === 'staging';
  }

  public getCorsOptions(): CorsOptions {
    const corsOrigin = this.config.CORS_ORIGIN;

    let origin: CorsOptions['origin'];

    if (corsOrigin === '*') {
      origin = (_requestOrigin, callback) => {
        // Allow all origins when "*" is specified
        callback(null, true);
      };
    } else {
      const allowedOrigins = corsOrigin
        .split('|')
        .map((origin: string) => origin.trim());

      origin = (requestOrigin, callback) => {
        if (!requestOrigin) {
          callback(null, true);
          return;
        }

        if (allowedOrigins.includes(requestOrigin)) {
          callback(null, true);
        } else {
          callback(new Error('Not allowed by CORS'));
        }
      };
    }

    return {
      origin,
      methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
      allowedHeaders: [
        'Accept',
        'Content-Length',
        'Content-Type',
        'Authorization',
        'x-organization-id',
      ],
      credentials: true,
      preflightContinue: false,
    };
  }
}
