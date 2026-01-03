import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ToLowerCase } from 'src/common/decorators/transform.decorators';

export class CreateUserDto {
  @IsNotEmpty()
  @IsEmail()
  @ApiProperty({
    example: 'johndoe@mailinator.com',
  })
  @ToLowerCase()
  email: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    example: 'John',
  })
  firstName: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    example: 'Doe',
  })
  lastName: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    example: 'Smith',
  })
  middleName: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    example: 'Test@12345',
  })
  password: string;

  googleId?: string;

  authProvider?: string;
}
