import { Router } from 'express';
import * as generalController from '../controllers/general.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize, PERMISSIONS } from '../middleware/rbac.js';

const router = Router();

router.use(authenticate);

router.get('/branches', generalController.getBranches);
router.post('/branches', authorize(PERMISSIONS.SETTINGS_EDIT), generalController.createBranch);
router.get('/users', authorize(PERMISSIONS.USERS_VIEW), generalController.getUsers);
router.get('/settings', authorize(PERMISSIONS.SETTINGS_VIEW), generalController.getSettings);
router.put('/settings', authorize(PERMISSIONS.SETTINGS_EDIT), generalController.updateSetting);
router.get('/customers', authorize(PERMISSIONS.SALES_VIEW), generalController.getCustomers);
router.post('/customers', authorize(PERMISSIONS.SALES_CREATE), generalController.createCustomer);
router.get('/suppliers', authorize(PERMISSIONS.INVENTORY_VIEW), generalController.getSuppliers);
router.post('/suppliers', authorize(PERMISSIONS.INVENTORY_CREATE), generalController.createSupplier);
router.post('/expenses', authorize(PERMISSIONS.ACCOUNTING_CREATE), generalController.createExpense);

export default router;
