import Joi from 'joi';

const numericFilterPattern = /^(>=|<=|>|<|=)?\d+(\.\d+)?$/;

export const productIdParamSchema = Joi.object({
  id: Joi.number().integer().positive().required()
});

export const createProductSchema = Joi.object({
  name: Joi.string().trim().min(2).max(255).required(),
  description: Joi.string().trim().allow('', null).max(2000).default(''),
  sku: Joi.string().trim().min(2).max(100).required(),
  cost: Joi.number().min(0).precision(2).required(),
  price: Joi.number().min(0).precision(2).required(),
  quantity: Joi.number().integer().min(0).required()
});

export const updateProductSchema = Joi.object({
  name: Joi.string().trim().min(2).max(255),
  description: Joi.string().trim().allow('', null).max(2000),
  sku: Joi.string().trim().min(2).max(100),
  cost: Joi.number().min(0).precision(2),
  price: Joi.number().min(0).precision(2),
  quantity: Joi.number().integer().min(0)
}).min(1);

export const listProductsQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  sort_by: Joi.string().valid('name', 'sku', 'price', 'cost', 'quantity', 'date_added', 'date_modified', 'profit_percentage').default('date_added'),
  sort_order: Joi.string().valid('asc', 'desc').default('desc'),
  name: Joi.string().trim().max(255),
  sku: Joi.string().trim().max(100),
  cost: Joi.string().pattern(numericFilterPattern),
  price: Joi.string().pattern(numericFilterPattern),
  quantity: Joi.string().pattern(numericFilterPattern),
  profit_percentage: Joi.string().pattern(numericFilterPattern)
});