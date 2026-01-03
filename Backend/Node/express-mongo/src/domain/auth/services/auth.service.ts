import { OAuth2Client } from 'google-auth-library';
import bcrypt from 'bcrypt';
import { ConfigService } from '@/config-service';
import { UserService } from '@/domain/user/services/user.service';
import { SessionService } from '@/domain/auth/services/session.service';
import { JWTService } from '@/domain/auth/services/jwt.service';
import { User } from '@/domain/user/models/user.model';

const configService = ConfigService.getInstance();
const config = configService.config;

export class AuthService {
  private userService: UserService;
  private sessionService: SessionService;
  private jwtService: JWTService;
  private googleClient: OAuth2Client;

  constructor() {
    this.userService = new UserService();
    this.sessionService = new SessionService();
    this.jwtService = new JWTService();
    this.googleClient = new OAuth2Client(config.GOOGLE_CLIENT_ID);
  }

  async verifyGoogleToken(idToken: string) {
    try {
      const ticket = await this.googleClient.verifyIdToken({
        idToken,
        audience: config.GOOGLE_CLIENT_ID,
      });

      const payload = ticket.getPayload();

      if (!payload) {
        throw new Error('Invalid token payload');
      }

      return {
        googleId: payload.sub,
        email: payload.email!,
        firstName: payload.given_name || '',
        lastName: payload.family_name || '',
        picture: payload.picture,
        emailVerified: payload.email_verified,
      };
    } catch (error) {
      throw new Error('Failed to verify Google token');
    }
  }

  async authenticateWithGoogle(
    idToken: string,
    deviceInfo?: string,
    ipAddress?: string,
  ) {
    const googleProfile = await this.verifyGoogleToken(idToken);

    let user = await this.userService.findByGoogleId(googleProfile.googleId);

    if (!user) {
      user = await this.userService.findByEmail(googleProfile.email);

      if (user) {
        // Link Google account to existing user
        user = await this.userService.update(user.id, {
          googleId: googleProfile.googleId,
          firstName: googleProfile.firstName || user.firstName,
          lastName: googleProfile.lastName || user.lastName,
          picture: googleProfile.picture || user.picture,
        });
      } else {
        // Create new user
        user = await this.userService.create({
          email: googleProfile.email,
          googleId: googleProfile.googleId,
          firstName: googleProfile.firstName,
          lastName: googleProfile.lastName,
          picture: googleProfile.picture,
          emailVerified: googleProfile.emailVerified,
          authProvider: 'google',
        });
      }
    } else {
      // Update user info from Google
      user = await this.userService.update(user.id, {
        firstName: googleProfile.firstName || user.firstName,
        lastName: googleProfile.lastName || user.lastName,
        picture: googleProfile.picture || user.picture,
      });
    }

    // Generate tokens and create session
    return await this.generateAuthResponse(user, deviceInfo, ipAddress);
  }

  async register(
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    deviceInfo?: string,
    ipAddress?: string,
  ) {
    const existingUser = await this.userService.findByEmail(email);

    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await this.userService.create({
      email,
      password: hashedPassword,
      firstName,
      lastName,
      authProvider: 'local',
      emailVerified: false,
    });

    // Generate tokens and create session
    return await this.generateAuthResponse(user, deviceInfo, ipAddress);
  }

  async login(
    email: string,
    password: string,
    deviceInfo?: string,
    ipAddress?: string,
  ) {
    // Find user
    const user = await this.userService.findByEmail(email);

    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Check if user registered with Google
    if (!user?.authProvider && user.authProvider === 'google') {
      throw new Error('Please sign in with Google');
    }

    if (!user.password) {
      throw new Error('Invalid email or password');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    // Generate tokens and create session
    return await this.generateAuthResponse(user, deviceInfo, ipAddress);
  }

  private async generateAuthResponse(
    user: User,
    deviceInfo?: string,
    ipAddress?: string,
  ) {
    // Create session
    const session = await this.sessionService.createUserSession(
      user,
      deviceInfo || 'Unknown',
      ipAddress || 'Unknown',
    );

    const { token: accessToken, expiryDate: accessTokenExpiry } =
      this.jwtService.generateToken(user, session.id);

    const { token: refreshToken, expiryDate: refreshTokenExpiry } =
      this.jwtService.generateRefreshToken(user, session.id);

    await this.sessionService.updateSessionRefreshToken(
      session.id,
      refreshToken,
    );

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        picture: user.picture,
        emailVerified: user.emailVerified,
      },
      accessToken,
      accessTokenExpiry,
      refreshToken,
      refreshTokenExpiry,
    };
  }

  async refreshAccessToken(refreshToken: string) {
    try {
      const verification =
        await this.jwtService.verifyRefreshToken(refreshToken);

      if (!verification.valid) {
        throw new Error('Invalid or expired refresh token');
      }

      const decoded = verification.decoded as any;
      const session = await this.sessionService.findSessionById(
        decoded.sessionId,
      );

      if (!session || session.refreshToken !== refreshToken) {
        throw new Error('Invalid session');
      }

      const user = await this.userService.findByGoogleId(decoded.id);
      if (!user) {
        throw new Error('User not found');
      }

      // Generate new access token
      const { token: newAccessToken, expiryDate: newAccessTokenExpiry } =
        this.jwtService.generateToken(user, session.id);

      // Generate new refresh token (optional: rotate refresh tokens)
      const { token: newRefreshToken, expiryDate: newRefreshTokenExpiry } =
        this.jwtService.generateRefreshToken(user, session.id);

      await this.sessionService.updateSessionRefreshToken(
        session.id,
        refreshToken,
      );

      return {
        accessToken: newAccessToken,
        accessTokenExpiry: newAccessTokenExpiry,
        refreshToken: newRefreshToken,
        refreshTokenExpiry: newRefreshTokenExpiry,
      };
    } catch (error) {
      throw new Error('Failed to refresh token');
    }
  }

  async logout(sessionId: string) {
    const session = await this.sessionService.findSessionById(sessionId);
    if (session) {
      await this.sessionService.invalidateSession(session.id);
    }
    return { message: 'Logged out successfully' };
  }

  async logoutAll(userId: string) {
    const count = await this.sessionService.invalidateAllUserSessions(userId);
    return { message: `Logged out from ${count} sessions` };
  }
}
