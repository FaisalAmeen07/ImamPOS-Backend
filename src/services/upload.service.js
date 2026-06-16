import cloudinary from '../config/cloudinary.js';
import config from '../config/index.js';
import { AppError } from '../utils/apiResponse.js';

const isConfigured = () =>
  config.cloudinary.cloudName && config.cloudinary.apiKey && config.cloudinary.apiSecret;

const toDataUri = (file) =>
  `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;

export const uploadImage = async (file, folder = 'pos/products') => {
  if (!isConfigured()) throw new AppError('Cloudinary is not configured', 500);
  if (!file) throw new AppError('No file provided', 400);

  const result = await cloudinary.uploader.upload(toDataUri(file), {
    folder,
    resource_type: 'image',
    transformation: [{ quality: 'auto', fetch_format: 'auto' }],
  });

  return formatResult(result, 'image', file.originalname);
};

export const uploadDocument = async (file, folder = 'pos/documents') => {
  if (!isConfigured()) throw new AppError('Cloudinary is not configured', 500);
  if (!file) throw new AppError('No file provided', 400);

  const result = await cloudinary.uploader.upload(toDataUri(file), {
    folder,
    resource_type: 'raw',
  });

  return formatResult(result, 'document', file.originalname);
};

export const uploadFile = async (file, folder = 'pos/uploads') => {
  if (!file) throw new AppError('No file provided', 400);
  if (file.mimetype.startsWith('image/')) return uploadImage(file, folder);
  return uploadDocument(file, folder);
};

export const deleteFile = async (publicId, resourceType = 'image') => {
  if (!isConfigured()) throw new AppError('Cloudinary is not configured', 500);
  if (!publicId) throw new AppError('Public ID required', 400);
  return cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
};

const formatResult = (result, type, originalName) => ({
  url: result.secure_url,
  publicId: result.public_id,
  format: result.format,
  bytes: result.bytes,
  width: result.width || null,
  height: result.height || null,
  type,
  originalName,
});

export const getCloudinaryStatus = () => ({
  configured: isConfigured(),
  cloudName: config.cloudinary.cloudName || null,
});
