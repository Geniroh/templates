export type UserSession = {
  id: string;
  userId: string;
  sessionToken: string;

  // Session Tokens
  refreshToken?: string;

  // Device & Location Information
  deviceInfo?: string;
  ipAddress?: string;
  userAgent?: string;

  // Session Management
  expiresAt: Date; // When session expires
  lastActivityAt?: Date; // Last time session was used

  // Metadata
  createdAt: Date;
  updatedAt: Date;
};
