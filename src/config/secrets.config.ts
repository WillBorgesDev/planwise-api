import * as Joi from 'joi';

export const secretsSchema = Joi.object({
  NODE_ENV: Joi.string().valid('local', 'dev', 'prod').default('local'),
  API_HOST: Joi.string().default('http://localhost:3000'),

  DB_WRITE_HOST: Joi.string().required(),
  DB_READ_HOST: Joi.string().required(),
  DB_PORT: Joi.number().required(),
  DB_USER: Joi.string().required(),
  DB_PASSWORD: Joi.string().required(),
  DB_DATABASE: Joi.string().required(),

  JWT_SECRET: Joi.string().required(),
  ACCESS_TOKEN_VALIDITY_DURATION_IN_SEC: Joi.number().required(),
  JWT_REFRESH_TOKEN_SECRET: Joi.string().required(),
  JWT_REFRESH_TOKEN_EXPIRATION_IN_SEC: Joi.number().required(),

  REDIS_HOST: Joi.string().required(),
  REDIS_PORT: Joi.number().required(),

  SWAGGER_USER: Joi.string().required(),
  SWAGGER_PASSWORD: Joi.string().required(),

  INVITE_LINK_BASE_URL: Joi.string().default('http://localhost:3000'),
  INVITE_TOKEN_EXPIRATION_DAYS: Joi.number().default(7),
});

export default () => ({
  jwtSecret: process.env.JWT_SECRET,
  accessTokenExpiration: parseInt(process.env.ACCESS_TOKEN_VALIDITY_DURATION_IN_SEC),
  refreshTokenSecret: process.env.JWT_REFRESH_TOKEN_SECRET,
  refreshTokenExpiration: parseInt(process.env.JWT_REFRESH_TOKEN_EXPIRATION_IN_SEC),
  inviteLinkBaseUrl: process.env.INVITE_LINK_BASE_URL,
  inviteTokenExpirationDays: parseInt(process.env.INVITE_TOKEN_EXPIRATION_DAYS ?? '7'),
});
