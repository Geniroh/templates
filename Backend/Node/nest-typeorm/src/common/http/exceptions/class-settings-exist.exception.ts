import { ConflictException } from '@nestjs/common';
import { ErrorType } from '@common/enums';

export class ClassSettingsExistException extends ConflictException {
  constructor(name: string) {
    super({
      errorType: ErrorType.ClassSettingsExists,
      message: `Class with name: "${name}" already exists`,
    });
  }
}
