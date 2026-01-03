import { Router, Request, Response } from 'express';
import HttpResponse from '@/utils/http-response';
import logger from '@/utils/logger';
import { AuthService } from '@/domain/auth/services/auth.service';
import { validateBody } from '@/middleware/validation.middleware';
import {
  EmailAndPasswordLoginDto,
  GoogleLoginDto,
} from '@/domain/auth/dto/login.dto';
import { EmailAndPasswordSignupDto } from '@/domain/auth/dto/signup.dto';
import { RefreshTokenDto } from '@/domain/auth/dto/refresh.dto';

const router = Router();
const authService = new AuthService();

router.post(
  '/google',
  validateBody(GoogleLoginDto.schema),
  async (req: Request, res: Response) => {
    try {
      const { error } = GoogleLoginDto.schema.validate(req.body);
      if (error) {
        return HttpResponse.badRequest(res, 'Validation failed', error.details);
      }

      const { idToken } = req.body;
      const deviceInfo = req.headers['user-agent'];
      const ipAddress = req.ip;

      // Authenticate with Google
      const authData = await authService.authenticateWithGoogle(
        idToken,
        deviceInfo,
        ipAddress,
      );

      logger.info(
        {
          userId: authData.user.id,
        },
        `Google authentication successful`,
      );

      return HttpResponse.ok(res, 'Login successful', authData);
    } catch (error: any) {
      logger.error({ error }, 'Google authentication failed');
      return HttpResponse.unauthorized(
        res,
        error.message || 'Authentication failed',
      );
    }
  },
);

router.post(
  '/register',
  validateBody(EmailAndPasswordSignupDto.schema),
  async (req: Request, res: Response) => {
    try {
      const { error } = EmailAndPasswordSignupDto.schema.validate(req.body);
      if (error) {
        return HttpResponse.badRequest(res, 'Validation failed', error.details);
      }

      const { email, password, firstName, lastName } = req.body;
      const deviceInfo = req.headers['user-agent'];
      const ipAddress = req.ip;

      // Register user
      const authData = await authService.register(
        email,
        password,
        firstName,
        lastName,
        deviceInfo,
        ipAddress,
      );

      logger.info({ userId: authData.user.id }, 'User registered successfully');

      return HttpResponse.created(res, 'Registration successful', authData);
    } catch (error: any) {
      logger.error({ error: error.message }, 'Registration failed');
      return HttpResponse.badRequest(
        res,
        error.message || 'Registration failed',
      );
    }
  },
);

router.post(
  '/login',
  validateBody(EmailAndPasswordLoginDto.schema),
  async (req: Request, res: Response) => {
    try {
      const { error } = EmailAndPasswordLoginDto.schema.validate(req.body);
      if (error) {
        return HttpResponse.badRequest(res, 'Validation failed', error.details);
      }

      const { email, password } = req.body;
      const deviceInfo = req.headers['user-agent'];
      const ipAddress = req.ip;

      // Login user
      const authData = await authService.login(
        email,
        password,
        deviceInfo,
        ipAddress,
      );

      logger.info({ userId: authData.user.id }, 'User logged in successfully');

      return HttpResponse.ok(res, 'Login successful', authData);
    } catch (error: any) {
      logger.error({ error: error.message }, 'Login failed');
      return HttpResponse.unauthorized(res, error.message || 'Login failed');
    }
  },
);

router.post(
  '/refresh',
  validateBody(RefreshTokenDto.schema),
  async (req: Request, res: Response) => {
    try {
      const { error } = RefreshTokenDto.schema.validate(req.body);
      if (error) {
        return HttpResponse.badRequest(res, 'Validation failed', error.details);
      }

      const { refreshToken } = req.body;

      logger.info('Token refresh initiated');

      // Refresh token
      const tokens = await authService.refreshAccessToken(refreshToken);

      logger.info('Token refreshed successfully');

      return HttpResponse.ok(res, 'Token refreshed', tokens);
    } catch (error: any) {
      logger.error({ error }, 'Token refresh failed');
      return HttpResponse.unauthorized(
        res,
        error.message || 'Token refresh failed',
      );
    }
  },
);

export default router;
