import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createProduct,
  deleteProduct,
  getProductById,
  listProducts,
  updateProduct
} from '../controllers/product.controller.js';
import {
  createProductSchema,
  listProductsQuerySchema,
  productIdParamSchema,
  updateProductSchema
} from '../validators/product.validator.js';

const router = Router();

router.get('/products', requireAuth, validate(listProductsQuerySchema, 'query'), asyncHandler(listProducts));
router.get('/products/:id', requireAuth, validate(productIdParamSchema, 'params'), asyncHandler(getProductById));
router.post('/products', requireAuth, validate(createProductSchema), asyncHandler(createProduct));
router.put('/products/:id', requireAuth, validate(productIdParamSchema, 'params'), validate(updateProductSchema), asyncHandler(updateProduct));
router.delete('/products/:id', requireAuth, validate(productIdParamSchema, 'params'), asyncHandler(deleteProduct));

export default router;