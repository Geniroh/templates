import { ErrorType } from '@common/enums';
import { UnprocessableEntityException } from '@nestjs/common';

export class UnmatchedHeaderException extends UnprocessableEntityException {
  constructor(
    message = 'Uploaded file headers does not match the required headers',
  ) {
    super({
      errorType: ErrorType.UnmatchedHeader,
      message,
    });
  }
}
