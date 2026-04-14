import { describe, expect, it } from 'vitest';
import {
  createProductSchema,
  listProductsQuerySchema,
  updateProductSchema
} from '../validators/product.validator.js';

describe('product validation schemas', () => {
  it('accepts a valid create product payload', () => {
    const { error } = createProductSchema.validate({
      name: 'Mechanical Keyboard',
      description: 'RGB keyboard',
      sku: 'KB-001',
      cost: 40,
      price: 75,
      quantity: 50
    });

    expect(error).toBeUndefined();
  });

  it('rejects negative quantity on create product', () => {
    const { error } = createProductSchema.validate({
      name: 'Mouse',
      sku: 'MS-001',
      cost: 10,
      price: 20,
      quantity: -1
    });

    expect(error).toBeDefined();
  });

  it('accepts a valid update payload with one field', () => {
    const { error } = updateProductSchema.validate({
      price: 80
    });

    expect(error).toBeUndefined();
  });

  it('accepts valid list query filters', () => {
    const { error, value } = listProductsQuerySchema.validate({
      page: '1',
      limit: '20',
      sort_by: 'profit_percentage',
      sort_order: 'desc',
      price: '>=50',
      quantity: '<=10'
    });

    expect(error).toBeUndefined();
    expect(value.page).toBe(1);
    expect(value.limit).toBe(20);
  });
});
