import prisma from '../config/database.js';
import { paginate, buildPagination } from '../utils/helpers.js';
import * as accountingService from './accounting.service.js';
import * as salesService from './sales.service.js';
import * as inventoryService from './inventory.service.js';

export const getProfitAndLoss = (query) =>
  accountingService.getProfitAndLoss(query.from, query.to, query.branchId);

export const getBalanceSheet = (query) =>
  accountingService.getBalanceSheet(query.to || query.from);

export const getTrialBalance = (query) =>
  accountingService.getTrialBalance(query.from, query.to);

export const getSalesReport = async (query) => {
  const { sales, pagination } = await salesService.getSales(query);
  const summary = await prisma.sale.aggregate({
    where: {
      createdAt: { gte: new Date(query.from), lte: new Date(query.to) },
      status: 'COMPLETED',
      ...(query.branchId && { branchId: query.branchId }),
    },
    _sum: { total: true, subtotal: true, taxAmount: true, discount: true },
    _count: true,
  });

  return { sales, summary, pagination };
};

export const getInventoryReport = async (query) => {
  const branchId = query.branchId && query.branchId !== 'all' ? query.branchId : null;
  const { inventory, pagination } = await inventoryService.getBranchInventory(branchId, {
    ...query,
    limit: query.limit || 500,
  });
  const totalValue = inventory.reduce(
    (s, inv) => s + inv.quantity * parseFloat(inv.product.costPrice),
    0
  );
  return { inventory, totalValue, pagination };
};

export const getReceivablesReport = async () => {
  const customers = await prisma.customer.findMany({
    where: { balance: { gt: 0 }, isActive: true },
    orderBy: { balance: 'desc' },
  });
  const total = customers.reduce((s, c) => s + parseFloat(c.balance), 0);
  return { customers, total };
};

export const getPayablesReport = async () => {
  const suppliers = await prisma.supplier.findMany({
    where: { balance: { gt: 0 }, isActive: true },
    orderBy: { balance: 'desc' },
  });
  const total = suppliers.reduce((s, s2) => s + parseFloat(s2.balance), 0);
  return { suppliers, total };
};

export const getExpensesReport = async (query) => {
  const { skip, take, page, limit } = paginate(query.page, query.limit);
  const where = { date: { gte: new Date(query.from), lte: new Date(query.to) } };

  const [expenses, total, summary] = await Promise.all([
    prisma.expense.findMany({ where, skip, take, orderBy: { date: 'desc' } }),
    prisma.expense.count({ where }),
    prisma.expense.groupBy({ by: ['category'], where, _sum: { amount: true } }),
  ]);

  return {
    expenses,
    byCategory: summary,
    pagination: buildPagination(total, page, limit),
  };
};

export const getDriverReport = async (query) => {
  const where = {};
  if (query.from || query.to) {
    where.createdAt = {};
    if (query.from) where.createdAt.gte = new Date(query.from);
    if (query.to) where.createdAt.lte = new Date(query.to);
  }

  const drivers = await prisma.driver.findMany({
    where: { isActive: true },
    include: {
      user: { select: { fullName: true, email: true } },
      deliveries: { where },
      collections: { where: { collectedAt: where.createdAt } },
    },
  });

  return drivers.map((d) => ({
    id: d.id,
    name: d.user.fullName,
    deliveries: d.deliveries.length,
    delivered: d.deliveries.filter((dl) => dl.status === 'DELIVERED').length,
    collections: d.collections.reduce((s, c) => s + parseFloat(c.amount), 0),
    cashBalance: d.cashBalance,
  }));
};

export const getDashboardStats = async (branchId) => {
  const todaySales = await salesService.getTodaySales(branchId);
  const lowStock = await inventoryService.getLowStockProducts(branchId);

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const monthlyRevenue = await prisma.sale.aggregate({
    where: {
      createdAt: { gte: startOfMonth },
      status: 'COMPLETED',
      ...(branchId && { branchId }),
    },
    _sum: { total: true },
  });

  const topProducts = await prisma.saleItem.groupBy({
    by: ['productId', 'productName'],
    _sum: { quantity: true, total: true },
    orderBy: { _sum: { total: 'desc' } },
    take: 5,
  });

  const salesTrend = await prisma.$queryRaw`
    SELECT DATE("createdAt") as date, SUM(total) as total, COUNT(*) as count
    FROM "Sale"
    WHERE "createdAt" >= ${startOfMonth} AND status = 'COMPLETED'
    GROUP BY DATE("createdAt")
    ORDER BY date ASC
  `.catch(() => []);

  return {
    todaySales,
    monthlyRevenue: monthlyRevenue._sum.total || 0,
    lowStockCount: lowStock.length,
    lowStockProducts: lowStock.slice(0, 5),
    topProducts,
    salesTrend,
  };
};

export const exportReport = async (type, query, format = 'csv') => {
  let data;
  switch (type) {
    case 'pl': data = await getProfitAndLoss(query); break;
    case 'balance-sheet': data = await getBalanceSheet(query); break;
    case 'trial-balance': data = await getTrialBalance(query); break;
    case 'sales': data = await getSalesReport(query); break;
    case 'inventory': data = await getInventoryReport(query); break;
    case 'receivables': data = await getReceivablesReport(); break;
    case 'payables': data = await getPayablesReport(); break;
    case 'expenses': data = await getExpensesReport(query); break;
    case 'drivers': data = await getDriverReport(query); break;
    default: throw new Error('Unknown report type');
  }
  return { data, format };
};
