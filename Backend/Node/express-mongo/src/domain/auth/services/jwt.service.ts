import jwt from 'jsonwebtoken';
import { ConfigService } from '@/config-service';
import { User } from '@/domain/user/models/user.model';

const config = ConfigService.getInstance().config;

export class JWTService {
  generateToken(user: User, sessionId: string) {
    const expiresIn = config.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'];

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        sessionId: sessionId,
      },
      config.JWT_SECRET as string,
      {
        expiresIn,
      },
    );

    const decoded = jwt.decode(token) as any;
    return { token, expiryDate: decoded.exp * 1000 };
  }

  generateRefreshToken(user: User, sessionId: string) {
    const expiresIn =
      config.REFRESH_TOKEN_EXPIRES_IN as jwt.SignOptions['expiresIn'];

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        sessionId: sessionId,
      },
      config.REFRESH_TOKEN_SECRET as string,
      {
        expiresIn,
      },
    );

    const decoded = jwt.decode(token) as any;
    return { token, expiryDate: decoded.exp * 1000 };
  }

  verifyToken(token: string) {
    try {
      const decoded = jwt.verify(token, config.JWT_SECRET);
      return { valid: true, decoded };
    } catch (error: any) {
      return { valid: false, error: error.message };
    }
  }

  verifyRefreshToken(token: string) {
    try {
      const decoded = jwt.verify(token, config.REFRESH_TOKEN_SECRET);
      return { valid: true, decoded };
    } catch (error: any) {
      return { valid: false, error: error.message };
    }
  }
}
