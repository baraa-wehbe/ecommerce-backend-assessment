import { AppError } from '../errors/AppError.js';

const ALLOWED_NUMERIC_OPERATORS = ['>=', '<=', '>', '<', '='];

const SQL_FIELD_MAP = {
  name: 'p.name',
  sku: 'p.sku',
  cost: 'p.cost',
  price: 'p.price',
  quantity: 'p.quantity'
};

const ALLOWED_SORT_FIELDS = {
  name: 'name',
  sku: 'sku',
  cost: 'cost',
  price: 'price',
  quantity: 'quantity',
  date_added: 'date_added',
  date_modified: 'date_modified',
  profit_percentage: 'profit_percentage'
};

export const parseNumericExpression = (fieldName, rawValue) => {
  if (typeof rawValue !== 'string' || rawValue.trim() === '') {
    throw new AppError(400, `Invalid filter for ${fieldName}`);
  }

  const value = rawValue.trim();
  const operator = ALLOWED_NUMERIC_OPERATORS.find((candidate) => value.startsWith(candidate)) || '=';
  const numericPart = operator === '=' ? value : value.slice(operator.length);
  const normalizedNumericText = numericPart.trim();

  if (normalizedNumericText === '' || Number.isNaN(Number(normalizedNumericText))) {
    throw new AppError(400, `Invalid numeric filter for ${fieldName}`);
  }

  return {
    operator,
    value: Number(normalizedNumericText)
  };
};

export const buildProductWhereClause = (query) => {
  const conditions = [];
  const replacements = {};

  if (query.name) {
    conditions.push(`${SQL_FIELD_MAP.name} LIKE :name`);
    replacements.name = `%${query.name.trim()}%`;
  }

  if (query.sku) {
    conditions.push(`${SQL_FIELD_MAP.sku} LIKE :sku`);
    replacements.sku = `%${query.sku.trim()}%`;
  }

  for (const field of ['cost', 'price', 'quantity']) {
    if (query[field] !== undefined) {
      const parsed = parseNumericExpression(field, query[field]);
      conditions.push(`${SQL_FIELD_MAP[field]} ${parsed.operator} :${field}`);
      replacements[field] = parsed.value;
    }
  }

  return {
    whereClause: conditions.length ? `WHERE ${conditions.join(' AND ')}` : '',
    replacements
  };
};

export const getProfitFilter = (query) => {
  if (query.profit_percentage === undefined) {
    return null;
  }

  return parseNumericExpression('profit_percentage', query.profit_percentage);
};

export const applyProfitFilter = (products, profitFilter) => {
  if (!profitFilter) {
    return products;
  }

  return products.filter((product) => {
    switch (profitFilter.operator) {
      case '>':
        return product.profit_percentage > profitFilter.value;
      case '<':
        return product.profit_percentage < profitFilter.value;
      case '>=':
        return product.profit_percentage >= profitFilter.value;
      case '<=':
        return product.profit_percentage <= profitFilter.value;
      case '=':
      default:
        return product.profit_percentage === profitFilter.value;
    }
  });
};

export const parseSorting = (sortBy, sortOrder) => {
  const normalizedSortBy = sortBy || 'date_added';
  const normalizedSortOrder = (sortOrder || 'desc').toLowerCase();

  if (!ALLOWED_SORT_FIELDS[normalizedSortBy]) {
    throw new AppError(400, `Invalid sort field: ${normalizedSortBy}`);
  }

  if (!['asc', 'desc'].includes(normalizedSortOrder)) {
    throw new AppError(400, `Invalid sort order: ${normalizedSortOrder}`);
  }

  return {
    sortBy: normalizedSortBy,
    sortOrder: normalizedSortOrder
  };
};

export const sortProducts = (products, sortBy, sortOrder) => {
  const direction = sortOrder === 'asc' ? 1 : -1;

  return [...products].sort((left, right) => {
    const leftValue = left[sortBy];
    const rightValue = right[sortBy];

    if (typeof leftValue === 'string' && typeof rightValue === 'string') {
      return leftValue.localeCompare(rightValue) * direction;
    }

    if (leftValue === rightValue) {
      return 0;
    }

    return leftValue > rightValue ? direction : -direction;
  });
};

export const paginate = (items, page, limit) => {
  const totalItems = items.length;
  const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / limit);
  const currentPage = totalPages === 0 ? 1 : Math.min(page, totalPages);
  const offset = (currentPage - 1) * limit;

  return {
    data: items.slice(offset, offset + limit),
    meta: {
      page: currentPage,
      limit,
      total_items: totalItems,
      total_pages: totalPages
    }
  };
};