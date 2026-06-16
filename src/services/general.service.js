import prisma from '../config/database.js';
import { AppError } from '../utils/apiResponse.js';
import { paginate, buildPagination } from '../utils/helpers.js';

export const getBranches = async () => {
  return prisma.branch.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } });
};

export const createBranch = async (data) => {
  const existing = await prisma.branch.findUnique({ where: { code: data.code } });
  if (existing) throw new AppError('Branch code already exists', 409);
  return prisma.branch.create({ data });
};

export const getUsers = async (query) => {
  const { skip, take, page, limit } = paginate(query.page, query.limit);
  const [users, total] = await Promise.all([
    prisma.user.findMany({
      skip,
      take,
      select: {
        id: true, fullName: true, email: true, phone: true, isActive: true, isVerified: true,
        branch: true, roles: { include: { role: true } }, createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.user.count(),
  ]);
  return { users, pagination: buildPagination(total, page, limit) };
};

export const getSettings = async (group) => {
  const where = group ? { group } : {};
  const settings = await prisma.setting.findMany({ where });
  return Object.fromEntries(settings.map((s) => [s.key, s.value]));
};

export const updateSetting = async (key, value, group = 'general') => {
  return prisma.setting.upsert({
    where: { key },
    create: { key, value, group },
    update: { value },
  });
};

export const getCustomers = async (query) => {
  const { skip, take, page, limit } = paginate(query.page, query.limit);
  const where = { isActive: true };
  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: 'insensitive' } },
      { phone: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  const [customers, total] = await Promise.all([
    prisma.customer.findMany({ where, skip, take, orderBy: { name: 'asc' } }),
    prisma.customer.count({ where }),
  ]);

  return { customers, pagination: buildPagination(total, page, limit) };
};

export const createCustomer = async (data) => prisma.customer.create({ data });

export const getSuppliers = async (query) => {
  const { skip, take, page, limit } = paginate(query.page, query.limit);
  const [suppliers, total] = await Promise.all([
    prisma.supplier.findMany({ where: { isActive: true }, skip, take, orderBy: { name: 'asc' } }),
    prisma.supplier.count({ where: { isActive: true } }),
  ]);
  return { suppliers, pagination: buildPagination(total, page, limit) };
};

export const createSupplier = async (data) => prisma.supplier.create({ data });

export const createExpense = async (data) => prisma.expense.create({ data });
