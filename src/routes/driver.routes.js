import { Router } from 'express';
import * as driverController from '../controllers/driver.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize, PERMISSIONS } from '../middleware/rbac.js';

const router = Router();

router.use(authenticate);

router.get('/', authorize(PERMISSIONS.DRIVERS_VIEW), driverController.getDrivers);
router.post('/', authorize(PERMISSIONS.DRIVERS_MANAGE), driverController.createDriver);
router.get('/deliveries', authorize(PERMISSIONS.DRIVERS_VIEW), driverController.getDeliveries);
router.post('/deliveries', authorize(PERMISSIONS.DRIVERS_MANAGE), driverController.createDelivery);
router.patch('/deliveries/:id/status', authorize(PERMISSIONS.DRIVERS_MANAGE), driverController.updateDeliveryStatus);
router.post('/:id/collections', authorize(PERMISSIONS.DRIVERS_MANAGE), driverController.recordCollection);
router.post('/:id/reconcile', authorize(PERMISSIONS.DRIVERS_MANAGE), driverController.reconcileCash);
router.get('/routes', authorize(PERMISSIONS.DRIVERS_VIEW), driverController.getRoutes);
router.post('/routes', authorize(PERMISSIONS.DRIVERS_MANAGE), driverController.createRoute);

export default router;
