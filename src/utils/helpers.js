import config from '../config/index.js';

export const formatCurrency = (amount, currency = config.currency) => {
  const num = parseFloat(amount) || 0;
  return new Intl.NumberFormat('en-UG', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(num);
};

export const calculateTax = (amount, rate = config.vatRate) => {
  const base = parseFloat(amount) || 0;
  const taxRate = parseFloat(rate) || 0;
  return (base * taxRate) / 100;
};

export const calculateDiscount = (amount, discount, type = 'fixed') => {
  const base = parseFloat(amount) || 0;
  const disc = parseFloat(discount) || 0;
  if (type === 'percentage') return (base * disc) / 100;
  return disc;
};

export const generateInvoiceNo = (prefix = 'INV') => {
  const date = new Date();
  const y = date.getFullYear().toString().slice(-2);
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const rand = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `${prefix}-${y}${m}${d}-${rand}`;
};

export const paginate = (page = 1, limit = 20) => {
  const p = Math.max(1, parseInt(page, 10) || 1);
  const l = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  return { skip: (p - 1) * l, take: l, page: p, limit: l };
};

export const buildPagination = (total, page, limit) => ({
  total,
  page,
  limit,
  totalPages: Math.ceil(total / limit),
  hasNext: page * limit < total,
  hasPrev: page > 1,
});
