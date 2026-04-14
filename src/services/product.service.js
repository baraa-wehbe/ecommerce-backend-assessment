import { QueryTypes } from 'sequelize';
import { sequelize } from '../database/sequelize.js';
import { AppError } from '../errors/AppError.js';
import { isDuplicateEntryError } from '../utils/databaseError.js';
import {
  applyProfitFilter,
  buildProductWhereClause,
  getProfitFilter,
  paginate,
  parseSorting,
  sortProducts
} from '../utils/filterBuilder.js';
import { attachProfitPercentage } from '../utils/productTransform.js';
import { getInsertId } from '../utils/queryResult.js';

const productSelectSql = `
  SELECT
    p.product_id,
    p.name,
    p.description,
    p.sku,
    CAST(p.cost AS DECIMAL(10, 2)) AS cost,
    CAST(p.price AS DECIMAL(10, 2)) AS price,
    p.quantity,
    p.date_added,
    p.date_modified
  FROM product p
`;

export const getProductById = async (productId, transaction = null) => {
  const products = await sequelize.query(
    `
      ${productSelectSql}
      WHERE p.product_id = :productId
      LIMIT 1
    `,
    {
      replacements: { productId },
      type: QueryTypes.SELECT,
      transaction
    }
  );

  if (products.length === 0) {
    throw new AppError(404, 'Product not found');
  }

  return attachProfitPercentage(products[0]);
};

export const createProduct = async (payload) => {
  return sequelize.transaction(async (transaction) => {
    const existingProducts = await sequelize.query(
      `
        SELECT product_id
        FROM product
        WHERE sku = :sku
        LIMIT 1
      `,
      {
        replacements: { sku: payload.sku },
        type: QueryTypes.SELECT,
        transaction
      }
    );

    if (existingProducts.length > 0) {
      throw new AppError(409, 'SKU already exists');
    }

    let result;

    try {
      [result] = await sequelize.query(
        `
          INSERT INTO product (
            name,
            description,
            sku,
            cost,
            price,
            quantity
          ) VALUES (
            :name,
            :description,
            :sku,
            :cost,
            :price,
            :quantity
          )
        `,
        {
          replacements: {
            name: payload.name,
            description: payload.description ?? '',
            sku: payload.sku,
            cost: payload.cost,
            price: payload.price,
            quantity: payload.quantity
          },
          transaction
        }
      );
    } catch (error) {
      if (isDuplicateEntryError(error)) {
        throw new AppError(409, 'SKU already exists');
      }

      throw error;
    }

    return getProductById(getInsertId(result), transaction);
  });
};

export const updateProduct = async (productId, payload) => {
  return sequelize.transaction(async (transaction) => {
    await getProductById(productId, transaction);

    if (payload.sku) {
      const conflictingProducts = await sequelize.query(
        `
          SELECT product_id
          FROM product
          WHERE sku = :sku
            AND product_id <> :productId
          LIMIT 1
        `,
        {
          replacements: {
            sku: payload.sku,
            productId
          },
          type: QueryTypes.SELECT,
          transaction
        }
      );

      if (conflictingProducts.length > 0) {
        throw new AppError(409, 'SKU already exists');
      }
    }

    const assignments = [];
    const replacements = { productId };

    for (const [key, value] of Object.entries(payload)) {
      assignments.push(`${key} = :${key}`);
      replacements[key] = value;
    }

    assignments.push('date_modified = CURRENT_TIMESTAMP');

    try {
      await sequelize.query(
        `
          UPDATE product
          SET ${assignments.join(', ')}
          WHERE product_id = :productId
        `,
        {
          replacements,
          transaction
        }
      );
    } catch (error) {
      if (isDuplicateEntryError(error)) {
        throw new AppError(409, 'SKU already exists');
      }

      throw error;
    }

    return getProductById(productId, transaction);
  });
};

export const deleteProduct = async (productId) => {
  return sequelize.transaction(async (transaction) => {
    const product = await getProductById(productId, transaction);

    await sequelize.query(
      `
        DELETE FROM product
        WHERE product_id = :productId
      `,
      {
        replacements: { productId },
        transaction
      }
    );

    return product;
  });
};

export const listProducts = async (query) => {
  const { page, limit, sort_by, sort_order } = query;
  const { whereClause, replacements } = buildProductWhereClause(query);
  const profitFilter = getProfitFilter(query);
  const { sortBy, sortOrder } = parseSorting(sort_by, sort_order);

  const rows = await sequelize.query(
    `
      ${productSelectSql}
      ${whereClause}
    `,
    {
      replacements,
      type: QueryTypes.SELECT
    }
  );

  const products = rows.map(attachProfitPercentage);
  const productsAfterProfitFilter = applyProfitFilter(products, profitFilter);
  const sortedProducts = sortProducts(productsAfterProfitFilter, sortBy, sortOrder);
  const paginatedResult = paginate(sortedProducts, page, limit);

  return {
    items: paginatedResult.data,
    meta: {
      ...paginatedResult.meta,
      sort_by: sortBy,
      sort_order: sortOrder
    }
  };
};
