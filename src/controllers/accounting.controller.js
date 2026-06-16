import { asyncHandler, successResponse, paginatedResponse } from '../utils/apiResponse.js';
import * as accountingService from '../services/accounting.service.js';

export const getAccounts = asyncHandler(async (req, res) => {
  const accounts = await accountingService.getAccounts(req.query);
  successResponse(res, accounts);
});

export const createAccount = asyncHandler(async (req, res) => {
  const account = await accountingService.createAccount(req.body);
  successResponse(res, account, 'Account created', 201);
});

export const createJournalEntry = asyncHandler(async (req, res) => {
  const entry = await accountingService.createJournalEntry(req.user.id, req.body);
  successResponse(res, entry, 'Journal entry created', 201);
});

export const getJournalEntries = asyncHandler(async (req, res) => {
  const { entries, pagination } = await accountingService.getJournalEntries(req.query);
  paginatedResponse(res, entries, pagination);
});

export const getTrialBalance = asyncHandler(async (req, res) => {
  const data = await accountingService.getTrialBalance(req.query.from, req.query.to);
  successResponse(res, data);
});

export const getBalanceSheet = asyncHandler(async (req, res) => {
  const data = await accountingService.getBalanceSheet(req.query.to || req.query.from);
  successResponse(res, data);
});

export const getProfitAndLoss = asyncHandler(async (req, res) => {
  const data = await accountingService.getProfitAndLoss(req.query.from, req.query.to, req.query.branchId);
  successResponse(res, data);
});
