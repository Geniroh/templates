import Joi from 'joi';

export class RefreshTokenDto {
  refreshToken!: string;

  static schema = Joi.object({
    refreshToken: Joi.string().required(),
  });
}
