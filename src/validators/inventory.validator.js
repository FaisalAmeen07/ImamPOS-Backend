import * as yup from 'yup';

export const createProductSchema = yup.object({
  body: yup.object({
    name: yup.string().required().max(200),
    sku: yup.string().required(),
    barcode: yup.string().nullable(),
    categoryId: yup.string().uuid().nullable(),
    brandId: yup.string().uuid().nullable(),
    costPrice: yup.number().min(0).required(),
    sellingPrice: yup.number().min(0).required(),
    taxRate: yup.number().min(0).max(100).default(18),
    unit: yup.string().default('pcs'),
    reorderLevel: yup.number().integer().min(0).default(10),
  }),
});

export const stockMovementSchema = yup.object({
  body: yup.object({
    branchId: yup.string().uuid().required(),
    productId: yup.string().uuid().required(),
    type: yup.string().oneOf(['STOCK_IN', 'STOCK_OUT', 'TRANSFER_IN', 'TRANSFER_OUT', 'ADJUSTMENT']).required(),
    quantity: yup.number().integer().positive().required(),
    notes: yup.string().nullable(),
    toBranchId: yup.string().uuid().nullable(),
  }),
});

export const createCategorySchema = yup.object({
  body: yup.object({
    name: yup.string().required().max(100),
    description: yup.string().nullable(),
    parentId: yup.string().uuid().nullable(),
  }),
});
