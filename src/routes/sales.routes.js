import { Router } from 'express';
import * as salesController from '../controllers/sales.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize, PERMISSIONS } from '../middleware/rbac.js';
import { validate } from '../middleware/validate.js';
import { createSaleSchema, refundSaleSchema } from '../validators/sales.validator.js';

const router = Router();

router.use(authenticate);

router.post('/', authorize(PERMISSIONS.SALES_CREATE), validate(createSaleSchema), salesController.createSale);
router.get('/', authorize(PERMISSIONS.SALES_VIEW), salesController.getSales);
router.get('/today', authorize(PERMISSIONS.SALES_VIEW), salesController.getTodaySales);
router.get('/:id', authorize(PERMISSIONS.SALES_VIEW), salesController.getSaleById);
router.post('/:id/refund', authorize(PERMISSIONS.SALES_EDIT), validate(refundSaleSchema), salesController.refundSale);

export default router;
