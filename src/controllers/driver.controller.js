import { asyncHandler, successResponse, paginatedResponse } from '../utils/apiResponse.js';
import * as driverService from '../services/driver.service.js';

export const getDrivers = asyncHandler(async (req, res) => {
  const { drivers, pagination } = await driverService.getDrivers(req.query);
  paginatedResponse(res, drivers, pagination);
});

export const createDriver = asyncHandler(async (req, res) => {
  const driver = await driverService.createDriver(req.body);
  successResponse(res, driver, 'Driver created', 201);
});

export const getDeliveries = asyncHandler(async (req, res) => {
  const { deliveries, pagination } = await driverService.getDeliveries(req.query);
  paginatedResponse(res, deliveries, pagination);
});

export const createDelivery = asyncHandler(async (req, res) => {
  const delivery = await driverService.createDelivery(req.body);
  successResponse(res, delivery, 'Delivery created', 201);
});

export const updateDeliveryStatus = asyncHandler(async (req, res) => {
  const delivery = await driverService.updateDeliveryStatus(req.params.id, req.body.status);
  successResponse(res, delivery, 'Delivery updated');
});

export const recordCollection = asyncHandler(async (req, res) => {
  const collection = await driverService.recordCollection(req.params.id, req.body);
  successResponse(res, collection, 'Collection recorded', 201);
});

export const getRoutes = asyncHandler(async (req, res) => {
  const routes = await driverService.getRoutes();
  successResponse(res, routes);
});

export const createRoute = asyncHandler(async (req, res) => {
  const route = await driverService.createRoute(req.body);
  successResponse(res, route, 'Route created', 201);
});

export const reconcileCash = asyncHandler(async (req, res) => {
  const driver = await driverService.reconcileDriverCash(req.params.id, req.body.amount);
  successResponse(res, driver, 'Cash reconciled');
});
