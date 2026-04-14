import { sendSuccess } from '../utils/response.js';
import * as authService from '../services/auth.service.js';

export const signup = async (req, res) => {
  const result = await authService.signup(req.body);
  return sendSuccess(res, 201, 'User created successfully', result);
};

export const login = async (req, res) => {
  const result = await authService.login(req.body);
  return sendSuccess(res, 200, 'Login successful', result);
};
