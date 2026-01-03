import { UnauthorizedException } from '@nestjs/common';
import { ErrorType } from '../../enums';

export class InvalidCredentialsException extends UnauthorizedException {
  constructor(message = 'Invalid credentials') {
    super({
      errorType: ErrorType.InvalidCredentials,
      message,
    });
  }
}
