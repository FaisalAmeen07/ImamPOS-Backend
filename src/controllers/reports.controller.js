import { asyncHandler, successResponse, paginatedResponse } from '../utils/apiResponse.js';
import * as reportsService from '../services/reports.service.js';

export const getDashboard = asyncHandler(async (req, res) => {
  const stats = await reportsService.getDashboardStats(req.query.branchId);
  successResponse(res, stats);
});

export const getProfitAndLoss = asyncHandler(async (req, res) => {
  const data = await reportsService.getProfitAndLoss(req.query);
  successResponse(res, data);
});

export const getBalanceSheet = asyncHandler(async (req, res) => {
  const data = await reportsService.getBalanceSheet(req.query);
  successResponse(res, data);
});

export const getTrialBalance = asyncHandler(async (req, res) => {
  const data = await reportsService.getTrialBalance(req.query);
  successResponse(res, data);
});

export const getSalesReport = asyncHandler(async (req, res) => {
  const data = await reportsService.getSalesReport(req.query);
  successResponse(res, data);
});

export const getInventoryReport = asyncHandler(async (req, res) => {
  const data = await reportsService.getInventoryReport(req.query);
  successResponse(res, data);
});

export const getReceivablesReport = asyncHandler(async (req, res) => {
  const data = await reportsService.getReceivablesReport();
  successResponse(res, data);
});

export const getPayablesReport = asyncHandler(async (req, res) => {
  const data = await reportsService.getPayablesReport();
  successResponse(res, data);
});

export const getExpensesReport = asyncHandler(async (req, res) => {
  const data = await reportsService.getExpensesReport(req.query);
  successResponse(res, data);
});

export const getDriverReport = asyncHandler(async (req, res) => {
  const data = await reportsService.getDriverReport(req.query);
  successResponse(res, data);
});

export const exportReport = asyncHandler(async (req, res) => {
  const { type } = req.params;
  const { format = 'csv' } = req.query;
  const { data } = await reportsService.exportReport(type, req.query, format);
  successResponse(res, data, 'Report exported');
});
