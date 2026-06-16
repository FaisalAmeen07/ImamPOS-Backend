import { asyncHandler, successResponse } from '../utils/apiResponse.js';
import * as uploadService from '../services/upload.service.js';
import { AppError } from '../utils/apiResponse.js';

export const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('No image file provided', 400);
  const folder = req.body.folder || 'pos/products';
  const result = await uploadService.uploadImage(req.file, folder);
  successResponse(res, result, 'Image uploaded successfully', 201);
});

export const uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('No document file provided', 400);
  const folder = req.body.folder || 'pos/documents';
  const result = await uploadService.uploadDocument(req.file, folder);
  successResponse(res, result, 'Document uploaded successfully', 201);
});

export const uploadFile = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('No file provided', 400);
  const folder = req.body.folder || 'pos/uploads';
  const result = await uploadService.uploadFile(req.file, folder);
  successResponse(res, result, 'File uploaded successfully', 201);
});

export const deleteFile = asyncHandler(async (req, res) => {
  const { publicId, resourceType = 'image' } = req.body;
  await uploadService.deleteFile(publicId, resourceType);
  successResponse(res, null, 'File deleted successfully');
});

export const getStatus = asyncHandler(async (req, res) => {
  successResponse(res, uploadService.getCloudinaryStatus());
});
