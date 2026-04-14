import { sendSuccess } from '../utils/response.js';
import * as inventoryService from '../services/inventory.service.js';

export const adjustInventory = async (req, res) => {
  const result = await inventoryService.adjustInventory(req.params.id, req.body);
  return sendSuccess(res, 200, 'Inventory adjusted successfully', result);
};

export const getInventoryHistory = async (req, res) => {
  const history = await inventoryService.getInventoryHistory(req.params.id, req.query.order);
  return sendSuccess(res, 200, 'Inventory history retrieved successfully', history);
};