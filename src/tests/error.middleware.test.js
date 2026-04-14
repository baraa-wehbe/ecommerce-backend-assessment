import { describe, expect, it, vi } from 'vitest';
import { AppError } from '../errors/AppError.js';
import { errorHandler } from '../middlewares/error.middleware.js';

const createResponseMock = () => {
  const response = {};
  response.status = vi.fn().mockReturnValue(response);
  response.json = vi.fn().mockReturnValue(response);
  return response;
};

describe('errorHandler', () => {
  it('returns the app error status and payload', () => {
    const response = createResponseMock();
    const error = new AppError(400, 'Validation failed', [
      { message: '"name" is required', path: 'name' }
    ]);

    errorHandler(error, {}, response, vi.fn());

    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith({
      success: false,
      message: 'Validation failed',
      details: [{ message: '"name" is required', path: 'name' }]
    });
  });

  it('maps duplicate database errors to a conflict response', () => {
    const response = createResponseMock();
    const error = {
      name: 'SequelizeDatabaseError',
      original: {
        code: 'ER_DUP_ENTRY',
        errno: 1062
      }
    };

    errorHandler(error, {}, response, vi.fn());

    expect(response.status).toHaveBeenCalledWith(409);
    expect(response.json).toHaveBeenCalledWith({
      success: false,
      message: 'Resource already exists',
      details: null
    });
  });
});
