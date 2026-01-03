import Joi from "joi";

export class EmailAndPasswordSignupDto {
  email!: string;
  password!: string;
  firstName!: string;
  lastName!: string;

  static schema = Joi.object({
    email: Joi.string().email().required().trim().lowercase(),
    password: Joi.string().required(),
    firstName: Joi.string().required(),
    lastName: Joi.string().required(),
  });
}
