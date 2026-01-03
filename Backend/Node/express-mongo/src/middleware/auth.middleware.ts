import { Request, Response, NextFunction } from 'express';
import { JWTService } from '../domain/auth/services/jwt.service';
import { SessionService } from '../domain/auth/services/session.service';
import logger from '../utils/logger';
import { UserService } from '@/domain/user/services/user.service';

const jwtService = new JWTService();
const sessionService = new SessionService();
const userService = new UserService();

interface IUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface AuthRequest extends Request {
  user?: IUser;
  sessionId?: string;
}

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<any> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No token provided',
      });
    }

    const token = authHeader.substring(7);
    const verification = await jwtService.verifyToken(token);

    if (!verification.valid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token',
      });
    }

    const decoded = verification.decoded as any;

    const session = await sessionService.findSessionById(decoded.sessionId);

    if (!session) {
      return res.status(401).json({
        success: false,
        message: 'Session expired or invalid',
      });
    }

    // Get user from database
    const user = await userService.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found',
      });
    }

    // Attach user, session, and portal to request
    req.user = {
      id: user.id,
      email: user.email,
      firstName: user.firstName as string,
      lastName: user.lastName as string,
    };
    req.sessionId = decoded.sessionId;

    next();
  } catch (error: any) {
    logger.error('Authentication error:', error);
    return res.status(401).json({
      success: false,
      message: 'Authentication failed',
    });
  }
};
