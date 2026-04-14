import { sendSuccess } from '../utils/response.js';
import * as productService from '../services/product.service.js';

export const createProduct = async (req, res) => {
  const product = await productService.createProduct(req.body);
  return sendSuccess(res, 201, 'Product created successfully', product);
};

export const updateProduct = async (req, res) => {
  const product = await productService.updateProduct(req.params.id, req.body);
  return sendSuccess(res, 200, 'Product updated successfully', product);
};

export const deleteProduct = async (req, res) => {
  const product = await productService.deleteProduct(req.params.id);
  return sendSuccess(res, 200, 'Product deleted successfully', product);
};

export const getProductById = async (req, res) => {
  const product = await productService.getProductById(req.params.id);
  return sendSuccess(res, 200, 'Product retrieved successfully', product);
};

export const listProducts = async (req, res) => {
  const result = await productService.listProducts(req.query);
  return sendSuccess(res, 200, 'Products retrieved successfully', result.items, result.meta);
};