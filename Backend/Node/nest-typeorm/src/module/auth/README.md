# Authentication Module

This module implements authentication using Passport with the following strategies:

## Strategies

1. **Local Strategy** - Email/Password authentication
2. **JWT Strategy** - Token-based authentication
3. **Google OAuth Strategy** - Google Sign-In

## Endpoints

### Public Endpoints

- `POST /api/v1/auth/signup` - Register a new user
- `POST /api/v1/auth/login` - Login with email and password
- `GET /api/v1/auth/google` - Initiate Google OAuth flow
- `GET /api/v1/auth/google/callback` - Google OAuth callback

### Protected Endpoints

- `GET /api/v1/auth/profile` - Get current user profile (requires JWT token)

## Usage

### Signup
```bash
POST /api/v1/auth/signup
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123",
  "firstName": "John",
  "lastName": "Doe",
  "middleName": "Smith" // optional
}
```

### Login
```bash
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123"
}
```

Response:
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe"
  },
  "accessToken": "jwt-token-here"
}
```

### Using Protected Routes
```bash
GET /api/v1/auth/profile
Authorization: Bearer <accessToken>
```

### Google OAuth
1. Navigate to `GET /api/v1/auth/google` to initiate OAuth flow
2. User will be redirected to Google for authentication
3. After authentication, user will be redirected to `/api/v1/auth/google/callback`
4. The callback will return user data and access token

## Environment Variables

Required environment variables:

```env
AUTH_SECRET=your-secret-key-here
ACCESS_TOKEN_EXPIRES_IN=15m
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:8080/api/v1/auth/google/callback
```

## Guards

- `JwtAuthGuard` - Protects routes requiring JWT authentication
- `LocalAuthGuard` - Used for login endpoint
- `GoogleAuthGuard` - Used for Google OAuth endpoints

## Decorators

- `@CurrentUser()` - Decorator to get the current authenticated user in controllers

Example:
```typescript
@UseGuards(JwtAuthGuard)
@Get('profile')
getProfile(@CurrentUser() user: any) {
  return user;
}
```

