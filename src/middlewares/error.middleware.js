import { AppError } from '../errors/AppError.js';
import { isDuplicateEntryError } from '../utils/databaseError.js';

export const errorHandler = (error, req, res, next) => {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
      details: error.details
    });
  }

  if (isDuplicateEntryError(error)) {
    return res.status(409).json({
      success: false,
      message: 'Resource already exists',
      details: null
    });
  }

  if (error?.name === 'SequelizeDatabaseError' || error?.name === 'SequelizeConnectionError') {
    return res.status(500).json({
      success: false,
      message: 'Database error',
      details: process.env.NODE_ENV === 'development' ? error.message : null
    });
  }

  return res.status(500).json({
    success: false,
    message: 'Internal server error',
    details: process.env.NODE_ENV === 'development' ? error.message : null
  });
};
