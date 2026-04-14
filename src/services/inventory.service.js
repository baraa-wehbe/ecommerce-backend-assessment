import { QueryTypes } from 'sequelize';
import { sequelize } from '../database/sequelize.js';
import { AppError } from '../errors/AppError.js';
import { attachProfitPercentage } from '../utils/productTransform.js';
import { getInsertId } from '../utils/queryResult.js';

const getLockedProductRow = async (productId, transaction) => {
  const products = await sequelize.query(
    `
      SELECT
        product_id,
        name,
        description,
        sku,
        CAST(cost AS DECIMAL(10, 2)) AS cost,
        CAST(price AS DECIMAL(10, 2)) AS price,
        quantity,
        date_added,
        date_modified
      FROM product
      WHERE product_id = :productId
      LIMIT 1
      FOR UPDATE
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

  return products[0];
};

export const adjustInventory = async (productId, payload) => {
  const transaction = await sequelize.transaction();

  try {
    const product = await getLockedProductRow(productId, transaction);
    const oldQuantity = Number(product.quantity);
    const newQuantity = oldQuantity + payload.quantity_change;

    if (newQuantity < 0) {
      throw new AppError(400, 'Inventory adjustment would result in negative stock');
    }

    await sequelize.query(
      `
        UPDATE product
        SET quantity = :newQuantity,
            date_modified = CURRENT_TIMESTAMP
        WHERE product_id = :productId
      `,
      {
        replacements: {
          productId,
          newQuantity
        },
        transaction
      }
    );

    const [result] = await sequelize.query(
      `
        INSERT INTO inventory_changes (
          product_id,
          quantity_change,
          source,
          old_quantity,
          new_quantity
        ) VALUES (
          :productId,
          :quantityChange,
          :source,
          :oldQuantity,
          :newQuantity
        )
      `,
      {
        replacements: {
          productId,
          quantityChange: payload.quantity_change,
          source: payload.source,
          oldQuantity,
          newQuantity
        },
        transaction
      }
    );

    await transaction.commit();

    return {
      adjustment_id: getInsertId(result),
      product: attachProfitPercentage({
        ...product,
        quantity: newQuantity
      }),
      adjustment: {
        product_id: Number(productId),
        quantity_change: payload.quantity_change,
        source: payload.source,
        old_quantity: oldQuantity,
        new_quantity: newQuantity
      }
    };
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

export const getInventoryHistory = async (productId, order = 'desc') => {
  const products = await sequelize.query(
    `
      SELECT product_id
      FROM product
      WHERE product_id = :productId
      LIMIT 1
    `,
    {
      replacements: { productId },
      type: QueryTypes.SELECT
    }
  );

  if (products.length === 0) {
    throw new AppError(404, 'Product not found');
  }

  const safeOrder = order.toLowerCase() === 'asc' ? 'ASC' : 'DESC';

  const history = await sequelize.query(
    `
      SELECT
        id,
        product_id,
        quantity_change,
        source,
        old_quantity,
        new_quantity,
        timestamp
      FROM inventory_changes
      WHERE product_id = :productId
      ORDER BY timestamp ${safeOrder}, id ${safeOrder}
    `,
    {
      replacements: { productId },
      type: QueryTypes.SELECT
    }
  );

  return history.map((entry) => ({
    ...entry,
    quantity_change: Number(entry.quantity_change),
    old_quantity: Number(entry.old_quantity),
    new_quantity: Number(entry.new_quantity)
  }));
};
