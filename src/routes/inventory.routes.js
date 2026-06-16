import { Router } from 'express';
import * as inventoryController from '../controllers/inventory.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize, PERMISSIONS } from '../middleware/rbac.js';
import { validate } from '../middleware/validate.js';
import { createProductSchema, stockMovementSchema, createCategorySchema } from '../validators/inventory.validator.js';

const router = Router();

router.use(authenticate);

router.get('/products', authorize(PERMISSIONS.INVENTORY_VIEW), inventoryController.getProducts);
router.get('/products/barcode/:barcode', authorize(PERMISSIONS.INVENTORY_VIEW), inventoryController.getProductByBarcode);
router.get('/products/:id', authorize(PERMISSIONS.INVENTORY_VIEW), inventoryController.getProductById);
router.post('/products', authorize(PERMISSIONS.INVENTORY_CREATE), validate(createProductSchema), inventoryController.createProduct);
router.put('/products/:id', authorize(PERMISSIONS.INVENTORY_EDIT), inventoryController.updateProduct);
router.delete('/products/:id', authorize(PERMISSIONS.INVENTORY_DELETE), inventoryController.deleteProduct);

router.get('/categories', authorize(PERMISSIONS.INVENTORY_VIEW), inventoryController.getCategories);
router.post('/categories', authorize(PERMISSIONS.INVENTORY_CREATE), validate(createCategorySchema), inventoryController.createCategory);
router.get('/brands', authorize(PERMISSIONS.INVENTORY_VIEW), inventoryController.getBrands);

router.get('/stock/:branchId', authorize(PERMISSIONS.INVENTORY_VIEW), inventoryController.getBranchInventory);
router.post('/stock/movement', authorize(PERMISSIONS.INVENTORY_EDIT), validate(stockMovementSchema), inventoryController.stockMovement);
router.get('/stock/movements', authorize(PERMISSIONS.INVENTORY_VIEW), inventoryController.getStockMovements);
router.get('/stock/low', authorize(PERMISSIONS.INVENTORY_VIEW), inventoryController.getLowStock);
router.post('/damage', authorize(PERMISSIONS.INVENTORY_EDIT), inventoryController.createDamageReport);

export default router;
