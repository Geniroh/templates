import { ConflictException } from '@nestjs/common';
import { ErrorType } from '../../enums';

export class ForeignKeyConflictException extends ConflictException {
  constructor(message = 'Foreign key conflict') {
    super({
      errorType: ErrorType.ForeignKeyConflict,
      message,
    });
  }
}
