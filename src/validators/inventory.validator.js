import Joi from 'joi';

export const productIdParamSchema = Joi.object({
  id: Joi.number().integer().positive().required()
});

export const inventoryAdjustmentSchema = Joi.object({
  quantity_change: Joi.number().integer().invalid(0).required(),
  source: Joi.string().valid('order', 'refund', 'manual_update', 'correction').required()
});

export const inventoryHistoryQuerySchema = Joi.object({
  order: Joi.string().valid('asc', 'desc').default('desc')
});