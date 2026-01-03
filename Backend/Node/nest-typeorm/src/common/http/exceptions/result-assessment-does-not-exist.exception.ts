import { ErrorType } from '@common/enums';
import { ConflictException } from '@nestjs/common';

export class ResultAssessmentDoesNotExistException extends ConflictException {
  constructor() {
    super({
      errorType: ErrorType.AssessmentResultDoesNotExists,
      message:
        'This assessment result does not exists for this class and subject',
    });
  }
}
