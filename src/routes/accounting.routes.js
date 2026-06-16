import { Router } from 'express';
import * as accountingController from '../controllers/accounting.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize, PERMISSIONS } from '../middleware/rbac.js';
import { validate } from '../middleware/validate.js';
import { journalEntrySchema, createAccountSchema } from '../validators/accounting.validator.js';

const router = Router();

router.use(authenticate);

router.get('/accounts', authorize(PERMISSIONS.ACCOUNTING_VIEW), accountingController.getAccounts);
router.post('/accounts', authorize(PERMISSIONS.ACCOUNTING_CREATE), validate(createAccountSchema), accountingController.createAccount);
router.get('/journals', authorize(PERMISSIONS.ACCOUNTING_VIEW), accountingController.getJournalEntries);
router.post('/journals', authorize(PERMISSIONS.ACCOUNTING_CREATE), validate(journalEntrySchema), accountingController.createJournalEntry);
router.get('/trial-balance', authorize(PERMISSIONS.ACCOUNTING_VIEW), accountingController.getTrialBalance);
router.get('/balance-sheet', authorize(PERMISSIONS.ACCOUNTING_VIEW), accountingController.getBalanceSheet);
router.get('/profit-loss', authorize(PERMISSIONS.ACCOUNTING_VIEW), accountingController.getProfitAndLoss);

export default router;
