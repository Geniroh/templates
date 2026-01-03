import { ConflictException } from '@nestjs/common';

export class StudentExistException extends ConflictException {
  constructor(identificationNumber: string) {
    super({
      message: `Student with identification number '${identificationNumber}' already exists`,
    });
  }
}
