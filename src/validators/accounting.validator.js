import * as yup from 'yup';

export const journalEntrySchema = yup.object({
  body: yup.object({
    description: yup.string().required(),
    date: yup.date().nullable(),
    lines: yup.array().of(yup.object({
      accountId: yup.string().uuid().required(),
      debit: yup.number().min(0).default(0),
      credit: yup.number().min(0).default(0),
      description: yup.string().nullable(),
    })).min(2).required(),
  }),
});

export const createAccountSchema = yup.object({
  body: yup.object({
    code: yup.string().required(),
    name: yup.string().required(),
    type: yup.string().oneOf(['ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE']).required(),
    parentId: yup.string().uuid().nullable(),
  }),
});

export const reportDateSchema = yup.object({
  query: yup.object({
    from: yup.date().required('From date is required'),
    to: yup.date().required('To date is required'),
    branchId: yup.string().uuid().nullable(),
  }),
});
