import { asyncHandler, successResponse, paginatedResponse } from '../utils/apiResponse.js';
import * as salesService from '../services/sales.service.js';

export const createSale = asyncHandler(async (req, res) => {
  const sale = await salesService.createSale(req.user.id, req.body);
  successResponse(res, sale, 'Sale completed successfully', 201);
});

export const getSales = asyncHandler(async (req, res) => {
  const { sales, pagination } = await salesService.getSales(req.query);
  paginatedResponse(res, sales, pagination);
});

export const getSaleById = asyncHandler(async (req, res) => {
  const sale = await salesService.getSaleById(req.params.id);
  successResponse(res, sale);
});

export const refundSale = asyncHandler(async (req, res) => {
  const result = await salesService.refundSale(req.params.id, req.user.id, req.body);
  successResponse(res, result, result.message);
});

export const getTodaySales = asyncHandler(async (req, res) => {
  const stats = await salesService.getTodaySales(req.query.branchId);
  successResponse(res, stats);
});
