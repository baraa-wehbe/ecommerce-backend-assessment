import Joi from 'joi';

const usernamePattern = /^[a-zA-Z0-9_]+$/;

export const signupSchema = Joi.object({
  firstname: Joi.string().trim().min(2).max(100).required(),
  lastname: Joi.string().trim().min(2).max(100).required(),
  username: Joi.string().trim().pattern(usernamePattern).min(3).max(50).required(),
  password: Joi.string().min(8).max(72).required()
});

export const loginSchema = Joi.object({
  username: Joi.string().trim().required(),
  password: Joi.string().required()
});