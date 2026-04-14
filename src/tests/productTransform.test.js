import { describe, expect, it } from 'vitest';
import { attachProfitPercentage, calculateProfitPercentage } from '../utils/productTransform.js';

describe('product transformation utilities', () => {
  it('calculates profit percentage correctly', () => {
    expect(calculateProfitPercentage(40, 75)).toBe(87.5);
  });

  it('returns 0 profit percentage when cost is 0', () => {
    expect(calculateProfitPercentage(0, 100)).toBe(0);
  });

  it('attaches computed profit percentage to product objects', () => {
    const product = attachProfitPercentage({
      product_id: 1,
      name: 'Keyboard',
      cost: '40.00',
      price: '75.00',
      quantity: '10'
    });

    expect(product.cost).toBe(40);
    expect(product.price).toBe(75);
    expect(product.quantity).toBe(10);
    expect(product.profit_percentage).toBe(87.5);
  });
});
