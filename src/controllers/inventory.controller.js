import { asyncHandler, successResponse, paginatedResponse } from '../utils/apiResponse.js';
import * as inventoryService from '../services/inventory.service.js';

export const getProducts = asyncHandler(async (req, res) => {
  const { products, pagination } = await inventoryService.getProducts(req.query);
  paginatedResponse(res, products, pagination);
});

export const getProductById = asyncHandler(async (req, res) => {
  const product = await inventoryService.getProductById(req.params.id);
  successResponse(res, product);
});

export const getProductByBarcode = asyncHandler(async (req, res) => {
  const product = await inventoryService.getProductByBarcode(req.params.barcode, req.query.branchId);
  successResponse(res, product);
});

export const createProduct = asyncHandler(async (req, res) => {
  const product = await inventoryService.createProduct(req.body);
  successResponse(res, product, 'Product created', 201);
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await inventoryService.updateProduct(req.params.id, req.body);
  successResponse(res, product, 'Product updated');
});

export const deleteProduct = asyncHandler(async (req, res) => {
  await inventoryService.deleteProduct(req.params.id);
  successResponse(res, null, 'Product deleted');
});

export const getCategories = asyncHandler(async (req, res) => {
  const categories = await inventoryService.getCategories();
  successResponse(res, categories);
});

export const createCategory = asyncHandler(async (req, res) => {
  const category = await inventoryService.createCategory(req.body);
  successResponse(res, category, 'Category created', 201);
});

export const getBrands = asyncHandler(async (req, res) => {
  const brands = await inventoryService.getBrands();
  successResponse(res, brands);
});

export const getBranchInventory = asyncHandler(async (req, res) => {
  const { inventory, pagination } = await inventoryService.getBranchInventory(req.params.branchId, req.query);
  paginatedResponse(res, inventory, pagination);
});

export const stockMovement = asyncHandler(async (req, res) => {
  const movement = await inventoryService.stockMovement(req.user.id, req.body);
  successResponse(res, movement, 'Stock movement recorded', 201);
});

export const getLowStock = asyncHandler(async (req, res) => {
  const products = await inventoryService.getLowStockProducts(req.query.branchId);
  successResponse(res, products);
});

export const getStockMovements = asyncHandler(async (req, res) => {
  const { movements, pagination } = await inventoryService.getStockMovements(req.query);
  paginatedResponse(res, movements, pagination);
});

export const createDamageReport = asyncHandler(async (req, res) => {
  const report = await inventoryService.createDamageReport(req.user.id, req.body);
  successResponse(res, report, 'Damage report created', 201);
});
