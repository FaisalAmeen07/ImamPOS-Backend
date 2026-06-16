import { Router } from 'express';
import * as reportsController from '../controllers/reports.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize, PERMISSIONS } from '../middleware/rbac.js';
import { validate } from '../middleware/validate.js';
import { reportDateSchema } from '../validators/accounting.validator.js';

const router = Router();

router.use(authenticate);

router.get('/dashboard', authorize(PERMISSIONS.REPORTS_VIEW), reportsController.getDashboard);
router.get('/profit-loss', authorize(PERMISSIONS.REPORTS_VIEW), validate(reportDateSchema), reportsController.getProfitAndLoss);
router.get('/balance-sheet', authorize(PERMISSIONS.REPORTS_VIEW), validate(reportDateSchema), reportsController.getBalanceSheet);
router.get('/trial-balance', authorize(PERMISSIONS.REPORTS_VIEW), validate(reportDateSchema), reportsController.getTrialBalance);
router.get('/sales', authorize(PERMISSIONS.REPORTS_VIEW), validate(reportDateSchema), reportsController.getSalesReport);
router.get('/inventory', authorize(PERMISSIONS.REPORTS_VIEW), reportsController.getInventoryReport);
router.get('/receivables', authorize(PERMISSIONS.REPORTS_VIEW), reportsController.getReceivablesReport);
router.get('/payables', authorize(PERMISSIONS.REPORTS_VIEW), reportsController.getPayablesReport);
router.get('/expenses', authorize(PERMISSIONS.REPORTS_VIEW), validate(reportDateSchema), reportsController.getExpensesReport);
router.get('/drivers', authorize(PERMISSIONS.REPORTS_VIEW), reportsController.getDriverReport);
router.get('/export/:type', authorize(PERMISSIONS.REPORTS_EXPORT), reportsController.exportReport);

export default router;
