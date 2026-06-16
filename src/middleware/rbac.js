import { AppError } from '../utils/apiResponse.js';

export const authorize = (...permissions) => (req, res, next) => {
  if (!req.user) return next(new AppError('Authentication required', 401));

  const isSuperAdmin = req.roles?.includes('super-admin');
  if (isSuperAdmin) return next();

  const hasPermission = permissions.some((p) => req.permissions?.includes(p));
  if (!hasPermission) {
    return next(new AppError('You do not have permission to perform this action', 403));
  }
  next();
};

export const authorizeRoles = (...roles) => (req, res, next) => {
  if (!req.user) return next(new AppError('Authentication required', 401));

  const hasRole = roles.some((r) => req.roles?.includes(r));
  if (!hasRole && !req.roles?.includes('super-admin')) {
    return next(new AppError('Insufficient role privileges', 403));
  }
  next();
};

export const PERMISSIONS = {
  USERS_VIEW: 'users.view',
  USERS_CREATE: 'users.create',
  USERS_EDIT: 'users.edit',
  USERS_DELETE: 'users.delete',
  INVENTORY_VIEW: 'inventory.view',
  INVENTORY_CREATE: 'inventory.create',
  INVENTORY_EDIT: 'inventory.edit',
  INVENTORY_DELETE: 'inventory.delete',
  SALES_VIEW: 'sales.view',
  SALES_CREATE: 'sales.create',
  SALES_EDIT: 'sales.edit',
  SALES_DELETE: 'sales.delete',
  ACCOUNTING_VIEW: 'accounting.view',
  ACCOUNTING_CREATE: 'accounting.create',
  ACCOUNTING_EDIT: 'accounting.edit',
  REPORTS_VIEW: 'reports.view',
  REPORTS_EXPORT: 'reports.export',
  DRIVERS_VIEW: 'drivers.view',
  DRIVERS_MANAGE: 'drivers.manage',
  SETTINGS_VIEW: 'settings.view',
  SETTINGS_EDIT: 'settings.edit',
};
