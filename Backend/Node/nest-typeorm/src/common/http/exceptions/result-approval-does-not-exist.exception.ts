import { ErrorType } from '@common/enums';
import { ConflictException } from '@nestjs/common';

export class ResultApprovalDoesNotExistException extends ConflictException {
  constructor() {
    super({
      errorType: ErrorType.ResultApprovalDoesNotExist,
      message:
        'This result approval does not exists for this class and subject',
    });
  }
}
