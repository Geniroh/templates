import { NotFoundException } from '@nestjs/common';
import { ErrorType } from '@common/enums';

export class StudentNotFoundInClassException extends NotFoundException {
  constructor() {
    super({
      errorType: ErrorType.StudentNotFoundInClass,
      message: 'Student does not exists in class',
    });
  }
}
