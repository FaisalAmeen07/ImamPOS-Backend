import { asyncHandler, successResponse, paginatedResponse } from '../utils/apiResponse.js';
import * as generalService from '../services/general.service.js';

export const getBranches = asyncHandler(async (req, res) => {
  const branches = await generalService.getBranches();
  successResponse(res, branches);
});

export const createBranch = asyncHandler(async (req, res) => {
  const branch = await generalService.createBranch(req.body);
  successResponse(res, branch, 'Branch created', 201);
});

export const getUsers = asyncHandler(async (req, res) => {
  const { users, pagination } = await generalService.getUsers(req.query);
  paginatedResponse(res, users, pagination);
});

export const getSettings = asyncHandler(async (req, res) => {
  const settings = await generalService.getSettings(req.query.group);
  successResponse(res, settings);
});

export const updateSetting = asyncHandler(async (req, res) => {
  const setting = await generalService.updateSetting(req.body.key, req.body.value, req.body.group);
  successResponse(res, setting, 'Setting updated');
});

export const getCustomers = asyncHandler(async (req, res) => {
  const { customers, pagination } = await generalService.getCustomers(req.query);
  paginatedResponse(res, customers, pagination);
});

export const createCustomer = asyncHandler(async (req, res) => {
  const customer = await generalService.createCustomer(req.body);
  successResponse(res, customer, 'Customer created', 201);
});

export const getSuppliers = asyncHandler(async (req, res) => {
  const { suppliers, pagination } = await generalService.getSuppliers(req.query);
  paginatedResponse(res, suppliers, pagination);
});

export const createSupplier = asyncHandler(async (req, res) => {
  const supplier = await generalService.createSupplier(req.body);
  successResponse(res, supplier, 'Supplier created', 201);
});

export const createExpense = asyncHandler(async (req, res) => {
  const expense = await generalService.createExpense(req.body);
  successResponse(res, expense, 'Expense recorded', 201);
});
