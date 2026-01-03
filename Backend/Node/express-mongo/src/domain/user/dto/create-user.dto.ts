import Joi from 'joi';

export class CreateUserDto {
  firstName!: string;
  lastName!: string;
  email!: string;
  password?: string;
  googleId?: string;
  emailVerified?: boolean;
  authProvider?: string;
  picture?: string;

  static schema = Joi.object({
    email: Joi.string().email().required().trim().lowercase(),
    password: Joi.string().optional(),
    firstName: Joi.string().required().trim(),
    lastName: Joi.string().required().trim(),
    googleId: Joi.string().optional(),
    emailVerified: Joi.boolean().optional(),
    authProvider: Joi.string().optional(),
    picture: Joi.string().uri().optional(),
  });
}
