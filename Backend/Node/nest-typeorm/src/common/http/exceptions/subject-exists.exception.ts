import { ConflictException } from '@nestjs/common';
import { ErrorType } from '../../enums';

export class SubjectExistsException extends ConflictException {
  constructor(name: string) {
    super({
      errorType: ErrorType.UserExists,
      message: `There's a class with name '${name}'`,
    });
  }
}
