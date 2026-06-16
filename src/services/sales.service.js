import prisma from '../config/database.js';
import { AppError } from '../utils/apiResponse.js';
import { paginate, buildPagination, calculateTax, calculateDiscount, generateInvoiceNo } from '../utils/helpers.js';
import config from '../config/index.js';
import * as accountingService from './accounting.service.js';

export const createSale = async (userId, data) => {
  const { branchId, customerId, items, discount, discountType, payments, notes } = data;

  const products = await prisma.product.findMany({
    where: { id: { in: items.map((i) => i.productId) } },
  });
  const productMap = Object.fromEntries(products.map((p) => [p.id, p]));

  let subtotal = 0;
  let totalTax = 0;
  const saleItems = [];

  for (const item of items) {
    const product = productMap[item.productId];
    if (!product) throw new AppError(`Product ${item.productId} not found`, 404);

    const inventory = await prisma.branchInventory.findUnique({
      where: { branchId_productId: { branchId, productId: item.productId } },
    });
    if (!inventory || inventory.quantity < item.quantity) {
      throw new AppError(`Insufficient stock for ${product.name}`, 400);
    }

    const lineTotal = item.unitPrice * item.quantity - (item.discount || 0);
    const taxAmount = calculateTax(lineTotal, product.taxRate || config.vatRate);
    subtotal += lineTotal;
    totalTax += taxAmount;

    saleItems.push({
      productId: item.productId,
      productName: product.name,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      discount: item.discount || 0,
      taxRate: product.taxRate || config.vatRate,
      taxAmount,
      total: lineTotal + taxAmount,
      costPrice: product.costPrice,
    });
  }

  const discountAmount = calculateDiscount(subtotal, discount, discountType);
  const total = subtotal - discountAmount + totalTax;
  const amountPaid = payments.reduce((sum, p) => sum + parseFloat(p.amount), 0);

  if (amountPaid < total) throw new AppError('Insufficient payment amount', 400);

  const sale = await prisma.$transaction(async (tx) => {
    const newSale = await tx.sale.create({
      data: {
        invoiceNo: generateInvoiceNo(),
        branchId,
        userId,
        customerId,
        subtotal,
        discount: discountAmount,
        discountType,
        taxAmount: totalTax,
        total,
        amountPaid,
        change: amountPaid - total,
        notes,
        items: { create: saleItems },
        payments: { create: payments },
      },
      include: { items: true, payments: true, customer: true },
    });

    for (const item of saleItems) {
      await tx.branchInventory.update({
        where: { branchId_productId: { branchId, productId: item.productId } },
        data: { quantity: { decrement: item.quantity } },
      });
      await tx.stockMovement.create({
        data: {
          branchId,
          productId: item.productId,
          userId,
          type: 'SALE',
          quantity: item.quantity,
          reference: newSale.invoiceNo,
        },
      });
    }

    return newSale;
  });

  try {
    await accountingService.postSaleJournal(sale, userId);
  } catch (err) {
    // Non-blocking - sale still succeeds
  }

  return sale;
};

export const getSales = async (query) => {
  const { skip, take, page, limit } = paginate(query.page, query.limit);
  const where = {};
  if (query.branchId) where.branchId = query.branchId;
  if (query.status) where.status = query.status;
  if (query.from || query.to) {
    where.createdAt = {};
    if (query.from) where.createdAt.gte = new Date(query.from);
    if (query.to) where.createdAt.lte = new Date(query.to);
  }

  const [sales, total] = await Promise.all([
    prisma.sale.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: { items: true, payments: true, customer: true, user: { select: { fullName: true } } },
    }),
    prisma.sale.count({ where }),
  ]);

  return { sales, pagination: buildPagination(total, page, limit) };
};

export const getSaleById = async (id) => {
  const sale = await prisma.sale.findUnique({
    where: { id },
    include: { items: { include: { product: true } }, payments: true, customer: true, branch: true, user: { select: { fullName: true } } },
  });
  if (!sale) throw new AppError('Sale not found', 404);
  return sale;
};

export const refundSale = async (id, userId, { reason, items }) => {
  const sale = await getSaleById(id);
  if (sale.status === 'REFUNDED') throw new AppError('Sale already refunded', 400);

  await prisma.sale.update({
    where: { id },
    data: { status: items ? 'PARTIAL_REFUND' : 'REFUNDED', notes: reason },
  });

  if (items) {
    for (const item of items) {
      const saleItem = sale.items.find((si) => si.id === item.saleItemId);
      if (saleItem) {
        await prisma.branchInventory.update({
          where: { branchId_productId: { branchId: sale.branchId, productId: saleItem.productId } },
          data: { quantity: { increment: item.quantity } },
        });
      }
    }
  } else {
    for (const item of sale.items) {
      await prisma.branchInventory.update({
        where: { branchId_productId: { branchId: sale.branchId, productId: item.productId } },
        data: { quantity: { increment: item.quantity } },
      });
    }
  }

  return { message: 'Refund processed successfully' };
};

export const getTodaySales = async (branchId) => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);

  const where = { createdAt: { gte: start, lte: end }, status: 'COMPLETED' };
  if (branchId) where.branchId = branchId;

  const result = await prisma.sale.aggregate({
    where,
    _sum: { total: true },
    _count: true,
  });

  return { total: result._sum.total || 0, count: result._count };
};
