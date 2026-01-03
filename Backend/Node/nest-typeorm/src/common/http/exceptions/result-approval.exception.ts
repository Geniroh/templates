import { NotImplementedException } from '@nestjs/common';
import { ErrorType } from '@common/enums';

export class ResultApprovalException extends NotImplementedException {
  constructor(message: string) {
    super({
      errorType: ErrorType.ResultApproval,
      message,
    });
  }
}
