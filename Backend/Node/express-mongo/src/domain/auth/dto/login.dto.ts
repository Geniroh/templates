import Joi from 'joi';

export class EmailAndPasswordLoginDto {
  email!: string;
  password!: string;

  static schema = Joi.object({
    email: Joi.string().email().required().trim().lowercase(),
    password: Joi.string().required(),
  });
}

export class GoogleLoginDto {
  idToken!: string;

  static schema = Joi.object({
    idToken: Joi.string().required(),
  });
}
