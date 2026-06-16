import prisma from '../config/database.js';
import { AppError } from '../utils/apiResponse.js';
import { paginate, buildPagination } from '../utils/helpers.js';

export const getDrivers = async (query) => {
  const { skip, take, page, limit } = paginate(query.page, query.limit);
  const [drivers, total] = await Promise.all([
    prisma.driver.findMany({
      skip,
      take,
      include: { user: { select: { fullName: true, email: true, phone: true } }, routes: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.driver.count(),
  ]);
  return { drivers, pagination: buildPagination(total, page, limit) };
};

export const createDriver = async (data) => {
  return prisma.driver.create({
    data,
    include: { user: { select: { fullName: true, email: true } } },
  });
};

export const getDeliveries = async (query) => {
  const { skip, take, page, limit } = paginate(query.page, query.limit);
  const where = {};
  if (query.driverId) where.driverId = query.driverId;
  if (query.status) where.status = query.status;

  const [deliveries, total] = await Promise.all([
    prisma.delivery.findMany({
      where,
      skip,
      take,
      include: { driver: { include: { user: { select: { fullName: true } } } }, route: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.delivery.count({ where }),
  ]);

  return { deliveries, pagination: buildPagination(total, page, limit) };
};

export const createDelivery = async (data) => {
  const reference = `DEL-${Date.now()}`;
  return prisma.delivery.create({
    data: { ...data, reference },
    include: { driver: { include: { user: true } }, route: true },
  });
};

export const updateDeliveryStatus = async (id, status) => {
  const delivery = await prisma.delivery.findUnique({ where: { id } });
  if (!delivery) throw new AppError('Delivery not found', 404);

  return prisma.delivery.update({
    where: { id },
    data: {
      status,
      deliveredAt: status === 'DELIVERED' ? new Date() : undefined,
    },
  });
};

export const recordCollection = async (driverId, { amount, reference, notes }) => {
  return prisma.$transaction(async (tx) => {
    const collection = await tx.cashCollection.create({
      data: { driverId, amount, reference, notes },
    });
    await tx.driver.update({
      where: { id: driverId },
      data: { cashBalance: { increment: amount } },
    });
    return collection;
  });
};

export const getRoutes = async () => {
  return prisma.route.findMany({
    where: { isActive: true },
    include: { driver: { include: { user: { select: { fullName: true } } } } },
  });
};

export const createRoute = async (data) => prisma.route.create({ data });

export const reconcileDriverCash = async (driverId, amount) => {
  const driver = await prisma.driver.findUnique({ where: { id: driverId } });
  if (!driver) throw new AppError('Driver not found', 404);

  return prisma.driver.update({
    where: { id: driverId },
    data: { cashBalance: { decrement: amount } },
  });
};
