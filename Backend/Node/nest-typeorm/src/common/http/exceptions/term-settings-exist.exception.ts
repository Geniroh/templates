import { ConflictException } from '@nestjs/common';
import { ErrorType } from '@common/enums';

export class TermSettingsExistException extends ConflictException {
  constructor(name: string) {
    super({
      errorType: ErrorType.TermSettingsExist,
      message: `Term settings for ${name} already exist`,
    });
  }
}
