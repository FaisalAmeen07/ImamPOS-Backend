import * as yup from 'yup';

const saleItemSchema = yup.object({
  productId: yup.string().uuid().required(),
  quantity: yup.number().integer().positive().required(),
  unitPrice: yup.number().min(0).required(),
  discount: yup.number().min(0).default(0),
});

const paymentSchema = yup.object({
  method: yup.string().oneOf(['CASH', 'MOBILE_MONEY', 'CARD', 'BANK_TRANSFER', 'CREDIT', 'SPLIT']).required(),
  amount: yup.number().positive().required(),
  reference: yup.string().nullable(),
});

export const createSaleSchema = yup.object({
  body: yup.object({
    branchId: yup.string().uuid().required(),
    customerId: yup.string().uuid().nullable(),
    items: yup.array().of(saleItemSchema).min(1).required(),
    discount: yup.number().min(0).default(0),
    discountType: yup.string().oneOf(['fixed', 'percentage']).default('fixed'),
    payments: yup.array().of(paymentSchema).min(1).required(),
    notes: yup.string().nullable(),
  }),
});

export const refundSaleSchema = yup.object({
  body: yup.object({
    reason: yup.string().required(),
    items: yup.array().of(yup.object({
      saleItemId: yup.string().uuid().required(),
      quantity: yup.number().integer().positive().required(),
    })).nullable(),
  }),
});
