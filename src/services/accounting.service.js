import prisma from '../config/database.js';
import { AppError } from '../utils/apiResponse.js';
import { paginate, buildPagination } from '../utils/helpers.js';

export const getAccounts = async (query) => {
  const where = { isActive: true };
  if (query.type) where.type = query.type;

  return prisma.account.findMany({
    where,
    include: { children: true, parent: true },
    orderBy: { code: 'asc' },
  });
};

export const createAccount = async (data) => {
  const existing = await prisma.account.findUnique({ where: { code: data.code } });
  if (existing) throw new AppError('Account code already exists', 409);
  return prisma.account.create({ data });
};

export const createJournalEntry = async (userId, { description, date, lines }) => {
  const totalDebit = lines.reduce((s, l) => s + parseFloat(l.debit || 0), 0);
  const totalCredit = lines.reduce((s, l) => s + parseFloat(l.credit || 0), 0);

  if (Math.abs(totalDebit - totalCredit) > 0.01) {
    throw new AppError('Journal entry must balance (debits must equal credits)', 400);
  }

  const reference = `JE-${Date.now()}`;

  return prisma.$transaction(async (tx) => {
    const entry = await tx.journalEntry.create({
      data: {
        reference,
        description,
        date: date ? new Date(date) : new Date(),
        userId,
        lines: { create: lines },
      },
      include: { lines: { include: { account: true } } },
    });

    for (const line of lines) {
      const netChange = parseFloat(line.debit || 0) - parseFloat(line.credit || 0);
      await tx.account.update({
        where: { id: line.accountId },
        data: { balance: { increment: netChange } },
      });
    }

    return entry;
  });
};

export const getJournalEntries = async (query) => {
  const { skip, take, page, limit } = paginate(query.page, query.limit);
  const where = {};
  if (query.from || query.to) {
    where.date = {};
    if (query.from) where.date.gte = new Date(query.from);
    if (query.to) where.date.lte = new Date(query.to);
  }

  const [entries, total] = await Promise.all([
    prisma.journalEntry.findMany({
      where,
      skip,
      take,
      orderBy: { date: 'desc' },
      include: { lines: { include: { account: true } }, user: { select: { fullName: true } } },
    }),
    prisma.journalEntry.count({ where }),
  ]);

  return { entries, pagination: buildPagination(total, page, limit) };
};

export const postSaleJournal = async (sale, userId) => {
  const cashAccount = await prisma.account.findFirst({ where: { code: '1000' } });
  const revenueAccount = await prisma.account.findFirst({ where: { code: '4000' } });
  const cogsAccount = await prisma.account.findFirst({ where: { code: '5000' } });
  const inventoryAccount = await prisma.account.findFirst({ where: { code: '1200' } });

  if (!cashAccount || !revenueAccount) return;

  const cogs = sale.items.reduce((s, i) => s + parseFloat(i.costPrice) * i.quantity, 0);
  const lines = [
    { accountId: cashAccount.id, debit: sale.total, credit: 0, description: `Sale ${sale.invoiceNo}` },
    { accountId: revenueAccount.id, debit: 0, credit: sale.subtotal - sale.discount, description: `Revenue ${sale.invoiceNo}` },
  ];

  if (cogsAccount && inventoryAccount && cogs > 0) {
    lines.push(
      { accountId: cogsAccount.id, debit: cogs, credit: 0, description: `COGS ${sale.invoiceNo}` },
      { accountId: inventoryAccount.id, debit: 0, credit: cogs, description: `Inventory ${sale.invoiceNo}` }
    );
  }

  return createJournalEntry(userId, {
    description: `Auto journal for sale ${sale.invoiceNo}`,
    lines,
  });
};

export const getTrialBalance = async (from, to) => {
  const accounts = await prisma.account.findMany({
    where: { isActive: true },
    include: {
      journalLines: {
        where: {
          journalEntry: {
            date: { gte: new Date(from), lte: new Date(to) },
          },
        },
      },
    },
    orderBy: { code: 'asc' },
  });

  return accounts.map((acc) => {
    const debit = acc.journalLines.reduce((s, l) => s + parseFloat(l.debit), 0);
    const credit = acc.journalLines.reduce((s, l) => s + parseFloat(l.credit), 0);
    return { code: acc.code, name: acc.name, type: acc.type, debit, credit, balance: debit - credit };
  });
};

export const getBalanceSheet = async (asOf) => {
  const date = new Date(asOf);
  const accounts = await prisma.account.findMany({
    where: { isActive: true, type: { in: ['ASSET', 'LIABILITY', 'EQUITY'] } },
    include: {
      journalLines: { where: { journalEntry: { date: { lte: date } } } },
    },
    orderBy: { code: 'asc' },
  });

  const grouped = { ASSET: [], LIABILITY: [], EQUITY: [] };
  for (const acc of accounts) {
    const balance = acc.journalLines.reduce((s, l) => s + parseFloat(l.debit) - parseFloat(l.credit), 0);
    grouped[acc.type].push({ code: acc.code, name: acc.name, balance });
  }

  const totalAssets = grouped.ASSET.reduce((s, a) => s + a.balance, 0);
  const totalLiabilities = grouped.LIABILITY.reduce((s, a) => s + a.balance, 0);
  const totalEquity = grouped.EQUITY.reduce((s, a) => s + a.balance, 0);

  return { ...grouped, totalAssets, totalLiabilities, totalEquity };
};

export const getProfitAndLoss = async (from, to, branchId) => {
  const fromDate = new Date(from);
  const toDate = new Date(to);

  const salesWhere = {
    createdAt: { gte: fromDate, lte: toDate },
    status: 'COMPLETED',
  };
  if (branchId) salesWhere.branchId = branchId;

  const [sales, expenses, revenueAccounts, expenseByCategory] = await Promise.all([
    prisma.sale.aggregate({ where: salesWhere, _sum: { subtotal: true, discount: true, taxAmount: true, total: true } }),
    prisma.expense.aggregate({
      where: { date: { gte: fromDate, lte: toDate } },
      _sum: { amount: true },
    }),
    prisma.account.findMany({
      where: { type: 'REVENUE', isActive: true },
      include: { journalLines: { where: { journalEntry: { date: { gte: fromDate, lte: toDate } } } } },
    }),
    prisma.expense.groupBy({
      by: ['category'],
      where: { date: { gte: fromDate, lte: toDate } },
      _sum: { amount: true },
    }),
  ]);

  const revenue = parseFloat(sales._sum.subtotal || 0) - parseFloat(sales._sum.discount || 0);
  const saleItems = await prisma.saleItem.findMany({
    where: { sale: salesWhere },
    select: { costPrice: true, quantity: true },
  });
  const cogs = saleItems.reduce((s, i) => s + parseFloat(i.costPrice) * i.quantity, 0);
  const operatingExpenses = parseFloat(expenses._sum.amount || 0);

  const incomeLines = revenueAccounts.map((a) => ({
    name: a.name,
    amount: a.journalLines.reduce((s, l) => s + parseFloat(l.credit) - parseFloat(l.debit), 0),
  })).filter((l) => l.amount !== 0);

  const expenseLines = expenseByCategory
    .map((e) => ({
      name: e.category,
      amount: parseFloat(e._sum.amount || 0),
    }))
    .filter((l) => l.amount !== 0)
    .sort((a, b) => b.amount - a.amount);

  const grossProfit = revenue - cogs;
  const netProfit = grossProfit - operatingExpenses;

  return {
    period: { from: fromDate, to: toDate },
    revenue,
    cogs,
    grossProfit,
    grossMargin: revenue > 0 ? ((grossProfit / revenue) * 100).toFixed(1) : 0,
    operatingExpenses,
    netProfit,
    netMargin: revenue > 0 ? ((netProfit / revenue) * 100).toFixed(1) : 0,
    income: incomeLines.length ? incomeLines : [{ name: 'Wholesale Revenue', amount: revenue }],
    expenses: expenseLines.length ? expenseLines : [{ name: 'Operating Expenses', amount: operatingExpenses }],
  };
};
