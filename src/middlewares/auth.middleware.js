import { AppError } from '../errors/AppError.js';
import { verifyToken } from '../utils/jwt.js';

export const extractBearerToken = (authorizationHeader) => {
  if (!authorizationHeader) {
    return null;
  }

  const match = authorizationHeader.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
};

export const requireAuth = (req, res, next) => {
  const authorizationHeader = req.headers.authorization;
  const token = extractBearerToken(authorizationHeader);

  if (!token) {
    return next(new AppError(401, 'Authorization token is required'));
  }

  try {
    const payload = verifyToken(token);
    req.auth = payload;
    next();
  } catch (error) {
    next(new AppError(401, 'Invalid or expired token'));
  }
};
