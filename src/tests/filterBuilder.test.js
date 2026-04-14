import { describe, expect, it } from 'vitest';
import {
  applyProfitFilter,
  buildProductWhereClause,
  paginate,
  parseNumericExpression,
  parseSorting,
  sortProducts
} from '../utils/filterBuilder.js';

describe('filterBuilder utilities', () => {
  it('parses a numeric expression with operator', () => {
    expect(parseNumericExpression('price', '>=10')).toEqual({
      operator: '>=',
      value: 10
    });
  });

  it('parses a numeric expression without explicit operator as equals', () => {
    expect(parseNumericExpression('quantity', '5')).toEqual({
      operator: '=',
      value: 5
    });
  });

  it('builds SQL where clause safely for string and numeric filters', () => {
    const result = buildProductWhereClause({
      name: 'mouse',
      sku: 'MS',
      price: '>=20'
    });

    expect(result.whereClause).toContain('p.name LIKE :name');
    expect(result.whereClause).toContain('p.sku LIKE :sku');
    expect(result.whereClause).toContain('p.price >= :price');
    expect(result.replacements).toEqual({
      name: '%mouse%',
      sku: '%MS%',
      price: 20
    });
  });

  it('validates sorting options', () => {
    expect(parseSorting('price', 'asc')).toEqual({
      sortBy: 'price',
      sortOrder: 'asc'
    });
  });

  it('sorts products by profit percentage descending', () => {
    const products = [
      { name: 'A', profit_percentage: 10 },
      { name: 'B', profit_percentage: 50 },
      { name: 'C', profit_percentage: 20 }
    ];

    const sorted = sortProducts(products, 'profit_percentage', 'desc');
    expect(sorted.map((item) => item.name)).toEqual(['B', 'C', 'A']);
  });

  it('filters products by computed profit', () => {
    const products = [
      { name: 'A', profit_percentage: 10 },
      { name: 'B', profit_percentage: 25 },
      { name: 'C', profit_percentage: 40 }
    ];

    const result = applyProfitFilter(products, {
      operator: '>=',
      value: 25
    });

    expect(result.map((item) => item.name)).toEqual(['B', 'C']);
  });

  it('paginates items correctly', () => {
    const result = paginate([1, 2, 3, 4, 5], 2, 2);

    expect(result.data).toEqual([3, 4]);
    expect(result.meta).toEqual({
      page: 2,
      limit: 2,
      total_items: 5,
      total_pages: 3
    });
  });
});
