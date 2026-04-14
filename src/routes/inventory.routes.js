import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  adjustInventory,
  getInventoryHistory
} from '../controllers/inventory.controller.js';
import {
  inventoryAdjustmentSchema,
  inventoryHistoryQuerySchema,
  productIdParamSchema
} from '../validators/inventory.validator.js';

const router = Router();

router.patch(
  '/products/:id/inventory-adjustments',
  requireAuth,
  validate(productIdParamSchema, 'params'),
  validate(inventoryAdjustmentSchema),
  asyncHandler(adjustInventory)
);

router.get(
  '/products/:id/inventory-adjustments',
  requireAuth,
  validate(productIdParamSchema, 'params'),
  validate(inventoryHistoryQuerySchema, 'query'),
  asyncHandler(getInventoryHistory)
);

export default router;