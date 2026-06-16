import prisma from '../config/database.js';
import { AppError } from '../utils/apiResponse.js';
import { paginate, buildPagination } from '../utils/helpers.js';

export const getProducts = async (query) => {
  const { skip, take, page, limit } = paginate(query.page, query.limit);
  const where = { isActive: true };
  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: 'insensitive' } },
      { sku: { contains: query.search, mode: 'insensitive' } },
      { barcode: { contains: query.search, mode: 'insensitive' } },
    ];
  }
  if (query.categoryId) where.categoryId = query.categoryId;

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      skip,
      take,
      orderBy: { name: 'asc' },
      include: { category: true, brand: true, variants: true },
    }),
    prisma.product.count({ where }),
  ]);

  return { products, pagination: buildPagination(total, page, limit) };
};

export const getProductById = async (id) => {
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: true, brand: true, variants: true, inventory: { include: { branch: true } } },
  });
  if (!product) throw new AppError('Product not found', 404);
  return product;
};

export const getProductByBarcode = async (barcode, branchId) => {
  const product = await prisma.product.findFirst({
    where: { OR: [{ barcode }, { sku: barcode }], isActive: true },
    include: {
      inventory: branchId ? { where: { branchId } } : true,
      category: true,
    },
  });
  if (!product) throw new AppError('Product not found', 404);
  return product;
};

export const createProduct = async (data) => {
  const slug = data.name.toLowerCase().replace(/\s+/g, '-');
  return prisma.product.create({
    data: { ...data, slug: undefined },
    include: { category: true, brand: true },
  });
};

export const updateProduct = async (id, data) => {
  await getProductById(id);
  return prisma.product.update({ where: { id }, data, include: { category: true, brand: true } });
};

export const deleteProduct = async (id) => {
  await getProductById(id);
  return prisma.product.update({ where: { id }, data: { isActive: false } });
};

export const getCategories = async () => {
  return prisma.category.findMany({
    where: { isActive: true },
    include: { children: true, _count: { select: { products: true } } },
    orderBy: { name: 'asc' },
  });
};

export const createCategory = async (data) => {
  const slug = data.name.toLowerCase().replace(/\s+/g, '-');
  return prisma.category.create({ data: { ...data, slug } });
};

export const getBrands = async () => prisma.brand.findMany({ orderBy: { name: 'asc' } });

export const getBranchInventory = async (branchId, query) => {
  const { skip, take, page, limit } = paginate(query.page, query.limit);
  const where = {};
  if (branchId && branchId !== 'all') {
    where.branchId = branchId;
  }
  if (query.lowStock) {
    where.product = { reorderLevel: { gte: prisma.branchInventory.fields.quantity } };
  }

  const [inventory, total] = await Promise.all([
    prisma.branchInventory.findMany({
      where,
      skip,
      take,
      include: { product: { include: { category: true } }, branch: true },
      orderBy: { product: { name: 'asc' } },
    }),
    prisma.branchInventory.count({ where }),
  ]);

  return { inventory, pagination: buildPagination(total, page, limit) };
};

export const stockMovement = async (userId, data) => {
  const { branchId, productId, type, quantity, notes, toBranchId } = data;

  return prisma.$transaction(async (tx) => {
    const movement = await tx.stockMovement.create({
      data: { branchId, productId, userId, type, quantity, notes, toBranchId },
    });

    const adjustQty = ['STOCK_IN', 'TRANSFER_IN', 'RETURN'].includes(type) ? quantity : -quantity;

    await tx.branchInventory.upsert({
      where: { branchId_productId: { branchId, productId } },
      create: { branchId, productId, quantity: Math.max(0, adjustQty) },
      update: { quantity: { increment: adjustQty } },
    });

    if (type === 'TRANSFER_OUT' && toBranchId) {
      await tx.branchInventory.upsert({
        where: { branchId_productId: { branchId: toBranchId, productId } },
        create: { branchId: toBranchId, productId, quantity },
        update: { quantity: { increment: quantity } },
      });
      await tx.stockMovement.create({
        data: { branchId: toBranchId, productId, userId, type: 'TRANSFER_IN', quantity, notes, fromBranchId: branchId },
      });
    }

    return movement;
  });
};

export const getLowStockProducts = async (branchId) => {
  const inventory = await prisma.branchInventory.findMany({
    where: branchId ? { branchId } : {},
    include: { product: true, branch: true },
  });
  return inventory.filter((inv) => inv.quantity <= inv.product.reorderLevel);
};

export const getStockMovements = async (query) => {
  const { skip, take, page, limit } = paginate(query.page, query.limit);
  const where = {};
  if (query.branchId) where.branchId = query.branchId;
  if (query.productId) where.productId = query.productId;

  const [movements, total] = await Promise.all([
    prisma.stockMovement.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: { product: true, branch: true, user: { select: { fullName: true } } },
    }),
    prisma.stockMovement.count({ where }),
  ]);

  return { movements, pagination: buildPagination(total, page, limit) };
};

export const createDamageReport = async (userId, { branchId, reason, items }) => {
  const reference = `DMG-${Date.now()}`;
  let totalValue = 0;
  const damageItems = [];

  for (const item of items) {
    const product = await prisma.product.findUnique({ where: { id: item.productId } });
    const totalCost = parseFloat(product.costPrice) * item.quantity;
    totalValue += totalCost;
    damageItems.push({ productId: item.productId, quantity: item.quantity, unitCost: product.costPrice, totalCost });
  }

  return prisma.$transaction(async (tx) => {
    const report = await tx.damageReport.create({
      data: { branchId, userId, reference, reason, totalValue, items: { create: damageItems } },
      include: { items: { include: { product: true } } },
    });

    for (const item of items) {
      await tx.branchInventory.update({
        where: { branchId_productId: { branchId, productId: item.productId } },
        data: { quantity: { decrement: item.quantity } },
      });
      await tx.stockMovement.create({
        data: { branchId, productId: item.productId, userId, type: 'DAMAGE', quantity: item.quantity, reference },
      });
    }

    return report;
  });
};
