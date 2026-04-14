import { describe, expect, it, vi } from 'vitest';
import { validate } from '../middlewares/validate.middleware.js';
import { listProductsQuerySchema } from '../validators/product.validator.js';

describe('validate middleware', () => {
  it('normalizes query parameters without replacing req.query', () => {
    const middleware = validate(listProductsQuerySchema, 'query');
    const next = vi.fn();
    const originalQuery = {
      page: '1',
      limit: '20',
      sort_by: 'profit_percentage',
      sort_order: 'desc'
    };
    const req = {
      query: originalQuery
    };

    middleware(req, {}, next);

    expect(next).toHaveBeenCalledWith();
    expect(req.query).toBe(originalQuery);
    expect(req.query.page).toBe(1);
    expect(req.query.limit).toBe(20);
    expect(req.query.sort_by).toBe('profit_percentage');
    expect(req.query.sort_order).toBe('desc');
  });
});
