import { Router } from 'express';
import authRoutes from './auth.routes.js';
import salesRoutes from './sales.routes.js';
import inventoryRoutes from './inventory.routes.js';
import accountingRoutes from './accounting.routes.js';
import reportsRoutes from './reports.routes.js';
import driverRoutes from './driver.routes.js';
import generalRoutes from './general.routes.js';
import uploadRoutes from './upload.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/sales', salesRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/accounting', accountingRoutes);
router.use('/reports', reportsRoutes);
router.use('/drivers', driverRoutes);
router.use('/general', generalRoutes);
router.use('/uploads', uploadRoutes);

router.get('/health', (req, res) => {
  res.json({ success: true, message: 'POS ERP API is running', timestamp: new Date().toISOString() });
});

export default router;
