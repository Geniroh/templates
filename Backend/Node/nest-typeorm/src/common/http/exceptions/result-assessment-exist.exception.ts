import { ErrorType } from '@common/enums';
import { ConflictException } from '@nestjs/common';

export class ResultAssessmentExistException extends ConflictException {
  constructor() {
    super({
      errorType: ErrorType.AssessmentResultExists,
      message:
        'This assessment result already exists for this class and subject',
    });
  }
}
