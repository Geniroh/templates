import { User } from '@/domain/user/models/user.model';
import { UserSession } from '@/domain/user/models/user-session.model';
import { UserSessionRepository } from '@/domain/user/repository/user-session.repository';
import * as crypto from 'crypto';
import { Request } from 'express';
import { DateUtil } from '@/utils/date.util';

export class SessionService {
  async createUserSession(
    user: User,
    deviceInfo?: string,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<UserSession> {
    const sessionToken = crypto.randomBytes(40).toString('hex');

    const expiresAt = DateUtil.addDays(7);

    const session: UserSession = {
      id: crypto.randomUUID(),
      userId: user.id,
      sessionToken,
      deviceInfo,
      ipAddress,
      userAgent: userAgent || deviceInfo,
      expiresAt,
      lastActivityAt: DateUtil.now(),
      createdAt: DateUtil.now(),
      updatedAt: DateUtil.now(),
    };

    return await UserSessionRepository.insertOne(session);
  }

  async updateSessionRefreshToken(
    sessionId: string,
    refreshToken: string,
  ): Promise<UserSession> {
    return await UserSessionRepository.updateOne(sessionId, { refreshToken });
  }

  async findSessionByToken(sessionToken: string): Promise<UserSession | null> {
    return await UserSessionRepository.findOne({ sessionToken });
  }

  async findSessionById(sessionId: string): Promise<UserSession | null> {
    return await UserSessionRepository.findOne({ id: sessionId });
  }

  async invalidateSession(sessionId: string): Promise<boolean> {
    return await UserSessionRepository.deleteOne(sessionId);
  }

  async invalidateAllUserSessions(userId: string): Promise<number> {
    return await UserSessionRepository.deleteManyByUserId(userId);
  }

  getClientInfo(req: Request) {
    return {
      ipAddress: req.ip || req.socket?.remoteAddress || 'unknown',
      userAgent: req.get('User-Agent') || 'unknown',
      deviceInfo: req.get('User-Agent') || 'unknown',
    };
  }
}
