import { Router } from 'express';
import * as uploadController from '../controllers/upload.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize, PERMISSIONS } from '../middleware/rbac.js';
import { uploadImage, uploadDocument, uploadAny, handleMulterError } from '../middleware/upload.js';

const router = Router();

router.use(authenticate);

router.get('/status', uploadController.getStatus);

router.post(
  '/image',
  authorize(PERMISSIONS.INVENTORY_CREATE, PERMISSIONS.SETTINGS_EDIT),
  uploadImage.single('file'),
  handleMulterError,
  uploadController.uploadImage
);

router.post(
  '/document',
  authorize(PERMISSIONS.INVENTORY_CREATE, PERMISSIONS.ACCOUNTING_CREATE),
  uploadDocument.single('file'),
  handleMulterError,
  uploadController.uploadDocument
);

router.post(
  '/file',
  authorize(PERMISSIONS.INVENTORY_CREATE, PERMISSIONS.SETTINGS_EDIT),
  uploadAny.single('file'),
  handleMulterError,
  uploadController.uploadFile
);

router.delete(
  '/',
  authorize(PERMISSIONS.INVENTORY_DELETE, PERMISSIONS.SETTINGS_EDIT),
  uploadController.deleteFile
);

export default router;
