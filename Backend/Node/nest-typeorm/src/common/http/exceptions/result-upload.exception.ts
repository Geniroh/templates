import { ConflictException } from '@nestjs/common';
import { ErrorType } from '@common/enums';

export class ResultUploadException extends ConflictException {
  constructor(message: string) {
    super({
      errorType: ErrorType.ResultUpload,
      message,
    });
  }
}
