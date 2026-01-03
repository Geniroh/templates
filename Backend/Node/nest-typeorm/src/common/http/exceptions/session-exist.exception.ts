import { ErrorType } from '@common/enums';
import { ConflictException } from '@nestjs/common';

export class SessionExistException extends ConflictException {
  constructor(name: string) {
    super({
      errorType: ErrorType.AlreadyExists,
      message: `The ${name} session already exists.`,
    });
  }
}
