export type User = {
  id: string;

  // Credentials
  email: string;
  password?: string;

  googleId?: string;
  picture?: string;
  authProvider?: string;

  firstName?: string;
  lastName?: string;

  emailVerified?: boolean;

  // Timestamps
  createdAt: Date;
  updatedAt: Date;
};
