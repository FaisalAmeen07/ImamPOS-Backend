import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const DEFAULT_PASSWORD = 'Admin@123456';

const ROLES = [
  { name: 'Super Admin', slug: 'super-admin', description: 'Full system access' },
  { name: 'Admin', slug: 'admin', description: 'Administrative access' },
  { name: 'Accountant', slug: 'accountant', description: 'Accounting and reports' },
  { name: 'Branch Manager', slug: 'branch-manager', description: 'Branch management' },
  { name: 'Cashier', slug: 'cashier', description: 'POS operations' },
  { name: 'Store Keeper', slug: 'store-keeper', description: 'Inventory management' },
  { name: 'Driver', slug: 'driver', description: 'Field sales and delivery' },
  { name: 'Sales Agent', slug: 'sales-agent', description: 'Sales operations' },
];

const DEMO_USERS = [
  { fullName: 'System Admin', email: 'admin@possystem.ug', role: 'super-admin' },
  { fullName: 'Admin User', email: 'admin2@possystem.ug', role: 'admin' },
  { fullName: 'Accountant User', email: 'accountant@possystem.ug', role: 'accountant' },
  { fullName: 'Branch Manager', email: 'manager@possystem.ug', role: 'branch-manager' },
  { fullName: 'Cashier User', email: 'cashier@possystem.ug', role: 'cashier' },
  { fullName: 'Store Keeper', email: 'storekeeper@possystem.ug', role: 'store-keeper' },
  { fullName: 'Driver User', email: 'driver@possystem.ug', role: 'driver' },
  { fullName: 'Sales Agent', email: 'sales@possystem.ug', role: 'sales-agent' },
];

const ROLE_PERMISSIONS = {
  'super-admin': null,
  admin: null,
  accountant: [
    'accounting.view', 'accounting.create', 'accounting.edit',
    'reports.view', 'reports.export', 'settings.view',
    'inventory.view', 'sales.view',
  ],
  'branch-manager': [
    'users.view', 'inventory.view', 'inventory.create', 'inventory.edit',
    'sales.view', 'sales.create', 'sales.edit',
    'reports.view', 'settings.view',
    'drivers.view', 'drivers.manage',
  ],
  cashier: ['sales.view', 'sales.create', 'inventory.view', 'reports.view'],
  'store-keeper': [
    'inventory.view', 'inventory.create', 'inventory.edit', 'inventory.delete',
    'reports.view', 'settings.view',
  ],
  driver: ['drivers.view', 'drivers.manage', 'sales.view', 'inventory.view'],
  'sales-agent': [
    'sales.view', 'sales.create', 'sales.edit',
    'inventory.view', 'reports.view', 'drivers.view',
  ],
};

const PERMISSIONS = [
  { name: 'View Users', slug: 'users.view', module: 'users' },
  { name: 'Create Users', slug: 'users.create', module: 'users' },
  { name: 'Edit Users', slug: 'users.edit', module: 'users' },
  { name: 'Delete Users', slug: 'users.delete', module: 'users' },
  { name: 'View Inventory', slug: 'inventory.view', module: 'inventory' },
  { name: 'Create Inventory', slug: 'inventory.create', module: 'inventory' },
  { name: 'Edit Inventory', slug: 'inventory.edit', module: 'inventory' },
  { name: 'Delete Inventory', slug: 'inventory.delete', module: 'inventory' },
  { name: 'View Sales', slug: 'sales.view', module: 'sales' },
  { name: 'Create Sales', slug: 'sales.create', module: 'sales' },
  { name: 'Edit Sales', slug: 'sales.edit', module: 'sales' },
  { name: 'Delete Sales', slug: 'sales.delete', module: 'sales' },
  { name: 'View Accounting', slug: 'accounting.view', module: 'accounting' },
  { name: 'Create Accounting', slug: 'accounting.create', module: 'accounting' },
  { name: 'Edit Accounting', slug: 'accounting.edit', module: 'accounting' },
  { name: 'View Reports', slug: 'reports.view', module: 'reports' },
  { name: 'Export Reports', slug: 'reports.export', module: 'reports' },
  { name: 'View Drivers', slug: 'drivers.view', module: 'drivers' },
  { name: 'Manage Drivers', slug: 'drivers.manage', module: 'drivers' },
  { name: 'View Settings', slug: 'settings.view', module: 'settings' },
  { name: 'Edit Settings', slug: 'settings.edit', module: 'settings' },
];

const CHART_OF_ACCOUNTS = [
  { code: '1000', name: 'Cash', type: 'ASSET' },
  { code: '1100', name: 'Accounts Receivable', type: 'ASSET' },
  { code: '1200', name: 'Inventory', type: 'ASSET' },
  { code: '2000', name: 'Accounts Payable', type: 'LIABILITY' },
  { code: '2100', name: 'VAT Payable', type: 'LIABILITY' },
  { code: '3000', name: 'Owner Equity', type: 'EQUITY' },
  { code: '4000', name: 'Wholesale Revenue', type: 'REVENUE' },
  { code: '4100', name: 'Retail Revenue', type: 'REVENUE' },
  { code: '5000', name: 'Cost of Goods Sold', type: 'EXPENSE' },
  { code: '6000', name: 'Utilities', type: 'EXPENSE' },
  { code: '6100', name: 'Rent', type: 'EXPENSE' },
  { code: '6200', name: 'Salaries', type: 'EXPENSE' },
];

const CATEGORIES = [
  { name: 'General', slug: 'general', description: 'General products' },
  { name: 'Groceries', slug: 'groceries', description: 'Food & staples' },
  { name: 'Beverages', slug: 'beverages', description: 'Drinks & beverages' },
  { name: 'Household', slug: 'household', description: 'Household items' },
  { name: 'Personal Care', slug: 'personal-care', description: 'Soap, toiletries' },
];

const BRANDS = ['Unga', 'Bidco', 'Mukwano', 'Nice', 'Coca-Cola'];

const PRODUCTS = [
  { name: 'Premium Rice 25kg', sku: 'RICE-25KG', barcode: '8901234567890', costPrice: 85000, sellingPrice: 95000, cat: 'groceries', stock: 120 },
  { name: 'Cooking Oil 5L', sku: 'OIL-5L', barcode: '8901234567891', costPrice: 32000, sellingPrice: 38000, cat: 'groceries', stock: 85 },
  { name: 'Sugar 2kg', sku: 'SUGAR-2KG', barcode: '8901234567892', costPrice: 8000, sellingPrice: 10000, cat: 'groceries', stock: 200 },
  { name: 'Maize Flour 10kg', sku: 'FLOUR-10KG', barcode: '8901234567893', costPrice: 28000, sellingPrice: 32000, cat: 'groceries', stock: 95 },
  { name: 'Soap Bar Pack', sku: 'SOAP-PACK', barcode: '8901234567894', costPrice: 12000, sellingPrice: 15000, cat: 'personal-care', stock: 8 },
  { name: 'Mineral Water 500ml x24', sku: 'WATER-24', barcode: '8901234567895', costPrice: 15000, sellingPrice: 18000, cat: 'beverages', stock: 60 },
  { name: 'Coca-Cola 500ml x24', sku: 'COKE-24', barcode: '8901234567896', costPrice: 35000, sellingPrice: 42000, cat: 'beverages', stock: 45 },
  { name: 'Tea Leaves 500g', sku: 'TEA-500', barcode: '8901234567897', costPrice: 12000, sellingPrice: 15000, cat: 'groceries', stock: 70 },
  { name: 'Salt 1kg', sku: 'SALT-1KG', barcode: '8901234567898', costPrice: 2000, sellingPrice: 3000, cat: 'groceries', stock: 150 },
  { name: 'Toothpaste Colgate', sku: 'PASTE-COL', barcode: '8901234567899', costPrice: 6000, sellingPrice: 8500, cat: 'personal-care', stock: 5 },
  { name: 'Washing Powder 2kg', sku: 'WASH-2KG', barcode: '8901234567900', costPrice: 14000, sellingPrice: 17000, cat: 'household', stock: 40 },
  { name: 'Tissue Roll x12', sku: 'TISSUE-12', barcode: '8901234567901', costPrice: 18000, sellingPrice: 22000, cat: 'household', stock: 55 },
  { name: 'Beans 2kg', sku: 'BEANS-2KG', barcode: '8901234567902', costPrice: 9000, sellingPrice: 11000, cat: 'groceries', stock: 6 },
  { name: 'Milk Powder 400g', sku: 'MILK-400', barcode: '8901234567903', costPrice: 22000, sellingPrice: 26000, cat: 'groceries', stock: 30 },
  { name: 'Bread Loaf', sku: 'BREAD-01', barcode: '8901234567904', costPrice: 3500, sellingPrice: 5000, cat: 'groceries', stock: 25 },
];

const CUSTOMERS = [
  { name: 'Kampala Wholesale Ltd', email: 'wholesale@kampala.ug', phone: '+256701111111', balance: 2500000 },
  { name: 'Mukono Traders', email: 'mukono@traders.ug', phone: '+256702222222', balance: 850000 },
  { name: 'Jinja Market Shop', phone: '+256703333333', balance: 420000 },
  { name: 'Walk-in Customer A', phone: '+256704444444', balance: 0 },
  { name: 'Entebbe Retail Store', email: 'entebbe@retail.ug', phone: '+256705555555', balance: 1200000 },
];

const SUPPLIERS = [
  { name: 'Bidco Uganda Ltd', email: 'orders@bidco.ug', phone: '+256312000001', balance: 5200000 },
  { name: 'Mukwano Group', email: 'supply@mukwano.ug', phone: '+256312000002', balance: 3100000 },
  { name: 'Unga Millers', email: 'sales@unga.ug', phone: '+256312000003', balance: 1800000 },
  { name: 'Nice House of Plastics', phone: '+256312000004', balance: 950000 },
];

const EXPENSES = [
  { category: 'Utilities', description: 'UMEME electricity bill - June', amount: 450000 },
  { category: 'Utilities', description: 'NWSC water bill', amount: 85000 },
  { category: 'Rent', description: 'Warehouse rent - Kampala', amount: 2000000 },
  { category: 'Salaries', description: 'Staff salaries - June', amount: 8500000 },
  { category: 'Utilities', description: 'Internet & phone', amount: 120000 },
  { category: 'Rent', description: 'Shop rent - Entebbe branch', amount: 800000 },
];

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(10, 0, 0, 0);
  return d;
}

async function main() {
  console.log('🌱 Seeding database...\n');

  for (const perm of PERMISSIONS) {
    await prisma.permission.upsert({ where: { slug: perm.slug }, update: {}, create: perm });
  }

  const allPermissions = await prisma.permission.findMany();

  for (const role of ROLES) {
    const created = await prisma.role.upsert({ where: { slug: role.slug }, update: {}, create: role });
    const slugList = ROLE_PERMISSIONS[role.slug];
    const permsToAssign = slugList === null
      ? allPermissions
      : allPermissions.filter((p) => slugList.includes(p.slug));

    await prisma.rolePermission.deleteMany({ where: { roleId: created.id } });

    for (const perm of permsToAssign) {
      await prisma.rolePermission.create({
        data: { roleId: created.id, permissionId: perm.id },
      });
    }
  }

  const branchHQ = await prisma.branch.upsert({
    where: { code: 'HQ' },
    update: {},
    create: { name: 'Head Office Kampala', code: 'HQ', address: 'Plot 15, Kampala Road', phone: '+256700000000' },
  });

  const branchEntebbe = await prisma.branch.upsert({
    where: { code: 'EBB' },
    update: {},
    create: { name: 'Entebbe Branch', code: 'EBB', address: 'Portal Road, Entebbe', phone: '+256700000001' },
  });

  const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, 12);
  const userMap = {};

  for (const demo of DEMO_USERS) {
    const role = await prisma.role.findUnique({ where: { slug: demo.role } });
    const user = await prisma.user.upsert({
      where: { email: demo.email },
      update: { password: hashedPassword, isVerified: true, emailVerifiedAt: new Date(), isActive: true },
      create: {
        fullName: demo.fullName, email: demo.email, password: hashedPassword,
        isVerified: true, emailVerifiedAt: new Date(), branchId: branchHQ.id,
      },
    });
    userMap[demo.role] = user;
    if (role) {
      await prisma.userRole.upsert({
        where: { userId_roleId: { userId: user.id, roleId: role.id } },
        update: {},
        create: { userId: user.id, roleId: role.id },
      });
    }
  }

  const admin = userMap['super-admin'];
  const cashier = userMap['cashier'];

  for (const acc of CHART_OF_ACCOUNTS) {
    await prisma.account.upsert({ where: { code: acc.code }, update: {}, create: acc });
  }

  const catMap = {};
  for (const c of CATEGORIES) {
    catMap[c.slug] = await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    });
  }

  for (const brandName of BRANDS) {
    await prisma.brand.upsert({ where: { name: brandName }, update: {}, create: { name: brandName } });
  }

  const productMap = {};
  for (const p of PRODUCTS) {
    const product = await prisma.product.upsert({
      where: { sku: p.sku },
      update: { sellingPrice: p.sellingPrice, costPrice: p.costPrice },
      create: {
        name: p.name, sku: p.sku, barcode: p.barcode,
        costPrice: p.costPrice, sellingPrice: p.sellingPrice,
        categoryId: catMap[p.cat]?.id, taxRate: 18,
      },
    });
    productMap[p.sku] = product;

    for (const branch of [branchHQ, branchEntebbe]) {
      const qty = branch.code === 'HQ' ? p.stock : Math.floor(p.stock * 0.4);
      await prisma.branchInventory.upsert({
        where: { branchId_productId: { branchId: branch.id, productId: product.id } },
        update: { quantity: qty },
        create: { branchId: branch.id, productId: product.id, quantity: qty },
      });
    }
  }

  const customerRecords = [];
  for (const c of CUSTOMERS) {
    const existing = await prisma.customer.findFirst({ where: { name: c.name } });
    const customer = existing || await prisma.customer.create({ data: { ...c, isActive: true } });
    customerRecords.push(customer);
  }

  for (const s of SUPPLIERS) {
    const existing = await prisma.supplier.findFirst({ where: { name: s.name } });
    if (!existing) await prisma.supplier.create({ data: { ...s, isActive: true } });
  }

  const salesData = [
    {
      invoiceNo: 'INV-SEED-001', daysBack: 0, customerIdx: 0,
      items: [{ sku: 'RICE-25KG', qty: 20 }, { sku: 'OIL-5L', qty: 15 }],
      payment: 'MOBILE_MONEY', total: 2470000,
    },
    {
      invoiceNo: 'INV-SEED-002', daysBack: 0, customerIdx: 3,
      items: [{ sku: 'SUGAR-2KG', qty: 5 }, { sku: 'BREAD-01', qty: 10 }],
      payment: 'CASH', total: 100000,
    },
    {
      invoiceNo: 'INV-SEED-003', daysBack: 1, customerIdx: 1,
      items: [{ sku: 'FLOUR-10KG', qty: 30 }, { sku: 'COKE-24', qty: 10 }],
      payment: 'BANK_TRANSFER', total: 1380000,
    },
    {
      invoiceNo: 'INV-SEED-004', daysBack: 3, customerIdx: 2,
      items: [{ sku: 'WATER-24', qty: 20 }, { sku: 'TEA-500', qty: 15 }],
      payment: 'CASH', total: 585000,
    },
    {
      invoiceNo: 'INV-SEED-005', daysBack: 5, customerIdx: 4,
      items: [{ sku: 'RICE-25KG', qty: 50 }, { sku: 'OIL-5L', qty: 40 }, { sku: 'SUGAR-2KG', qty: 100 }],
      payment: 'MOBILE_MONEY', total: 5050000,
    },
    {
      invoiceNo: 'INV-SEED-006', daysBack: 7, customerIdx: 0,
      items: [{ sku: 'SOAP-PACK', qty: 25 }, { sku: 'WASH-2KG', qty: 20 }],
      payment: 'CASH', total: 715000,
    },
    {
      invoiceNo: 'INV-SEED-007', daysBack: 14, customerIdx: 1,
      items: [{ sku: 'MILK-400', qty: 12 }, { sku: 'PASTE-COL', qty: 24 }],
      payment: 'CASH', total: 516000,
    },
    {
      invoiceNo: 'INV-SEED-008', daysBack: 20, customerIdx: 4,
      items: [{ sku: 'TISSUE-12', qty: 30 }, { sku: 'BEANS-2KG', qty: 40 }],
      payment: 'MOBILE_MONEY', total: 1100000,
    },
  ];

  for (const sale of salesData) {
    const exists = await prisma.sale.findUnique({ where: { invoiceNo: sale.invoiceNo } });
    if (exists) continue;

    let subtotal = 0;
    const saleItems = sale.items.map((item) => {
      const product = productMap[item.sku];
      const lineTotal = parseFloat(product.sellingPrice) * item.qty;
      subtotal += lineTotal;
      const taxAmount = (lineTotal * 18) / 100;
      return {
        productId: product.id,
        productName: product.name,
        quantity: item.qty,
        unitPrice: product.sellingPrice,
        discount: 0,
        taxRate: 18,
        taxAmount,
        total: lineTotal + taxAmount,
        costPrice: product.costPrice,
      };
    });

    const taxAmount = saleItems.reduce((s, i) => s + parseFloat(i.taxAmount), 0);
    const total = subtotal + taxAmount;

    await prisma.sale.create({
      data: {
        invoiceNo: sale.invoiceNo,
        branchId: branchHQ.id,
        userId: cashier.id,
        customerId: customerRecords[sale.customerIdx]?.id,
        status: 'COMPLETED',
        subtotal,
        discount: 0,
        taxAmount,
        total,
        amountPaid: total,
        change: 0,
        createdAt: daysAgo(sale.daysBack),
        items: { create: saleItems },
        payments: { create: [{ method: sale.payment, amount: total }] },
      },
    });
  }

  for (const exp of EXPENSES) {
    const exists = await prisma.expense.findFirst({ where: { description: exp.description } });
    if (!exists) {
      await prisma.expense.create({
        data: { ...exp, branchId: branchHQ.id, date: daysAgo(Math.floor(Math.random() * 25)) },
      });
    }
  }

  const cashAccount = await prisma.account.findUnique({ where: { code: '1000' } });
  const revenueAccount = await prisma.account.findUnique({ where: { code: '4000' } });
  const utilitiesAccount = await prisma.account.findUnique({ where: { code: '6000' } });

  const jeRef = 'JE-SEED-001';
  const jeExists = await prisma.journalEntry.findUnique({ where: { reference: jeRef } });
  if (!jeExists && cashAccount && revenueAccount) {
    await prisma.journalEntry.create({
      data: {
        reference: jeRef,
        description: 'Opening cash balance',
        date: daysAgo(30),
        userId: admin.id,
        lines: {
          create: [
            { accountId: cashAccount.id, debit: 5000000, credit: 0, description: 'Opening cash' },
            { accountId: revenueAccount.id, debit: 0, credit: 5000000, description: 'Opening balance' },
          ],
        },
      },
    });
  }

  const jeRef2 = 'JE-SEED-002';
  const jeExists2 = await prisma.journalEntry.findUnique({ where: { reference: jeRef2 } });
  if (!jeExists2 && cashAccount && utilitiesAccount) {
    await prisma.journalEntry.create({
      data: {
        reference: jeRef2,
        description: 'Utilities payment',
        date: daysAgo(5),
        userId: admin.id,
        lines: {
          create: [
            { accountId: utilitiesAccount.id, debit: 450000, credit: 0, description: 'Electricity' },
            { accountId: cashAccount.id, debit: 0, credit: 450000, description: 'Cash paid' },
          ],
        },
      },
    });
  }

  const driverUser = userMap['driver'];
  let driver = await prisma.driver.findUnique({ where: { userId: driverUser.id } });
  if (!driver) {
    driver = await prisma.driver.create({
      data: {
        userId: driverUser.id,
        licenseNo: 'UG-DL-12345',
        vehicleNo: 'UBF 234A',
        phone: '+256789000001',
        cashBalance: 350000,
      },
    });
  }

  let route = await prisma.route.findFirst({ where: { driverId: driver.id } });
  if (!route) {
    route = await prisma.route.create({
      data: { name: 'Kampala Central Route', driverId: driver.id, description: 'Nakawa → Ntinda → Kololo' },
    });
  }

  const deliveries = [
    { ref: 'DEL-SEED-001', customer: 'Kampala Wholesale Ltd', address: 'Industrial Area, Kampala', amount: 850000, status: 'DELIVERED', daysBack: 1 },
    { ref: 'DEL-SEED-002', customer: 'Mukono Traders', address: 'Mukono Town', amount: 420000, status: 'DELIVERED', daysBack: 2 },
    { ref: 'DEL-SEED-003', customer: 'Jinja Market Shop', address: 'Jinja Main St', amount: 280000, status: 'IN_TRANSIT', daysBack: 0 },
    { ref: 'DEL-SEED-004', customer: 'Entebbe Retail', address: 'Entebbe Town', amount: 650000, status: 'PENDING', daysBack: 0 },
    { ref: 'DEL-SEED-005', customer: 'Nakawa Depot', address: 'Nakawa, Kampala', amount: 320000, status: 'DELIVERED', daysBack: 3 },
  ];

  for (const d of deliveries) {
    const exists = await prisma.delivery.findUnique({ where: { reference: d.ref } });
    if (!exists) {
      await prisma.delivery.create({
        data: {
          reference: d.ref,
          driverId: driver.id,
          routeId: route?.id,
          customerName: d.customer,
          address: d.address,
          phone: '+256700000000',
          amount: d.amount,
          status: d.status,
          deliveredAt: d.status === 'DELIVERED' ? daysAgo(d.daysBack) : null,
          createdAt: daysAgo(d.daysBack),
        },
      });
    }
  }

  const collExists = await prisma.cashCollection.findFirst({ where: { reference: 'COL-SEED-001' } });
  if (!collExists) {
    await prisma.cashCollection.create({
      data: { driverId: driver.id, amount: 850000, reference: 'COL-SEED-001', notes: 'Cash collected from deliveries', collectedAt: daysAgo(1) },
    });
    await prisma.cashCollection.create({
      data: { driverId: driver.id, amount: 420000, reference: 'COL-SEED-002', notes: 'Mukono collection', collectedAt: daysAgo(2) },
    });
  }

  for (const key of ['vat_rate', 'currency', 'company_name']) {
    const vals = { vat_rate: '18', currency: 'UGX', company_name: 'POS System Uganda' };
    await prisma.setting.upsert({
      where: { key },
      update: {},
      create: { key, value: vals[key], group: key === 'vat_rate' ? 'tax' : 'general' },
    });
  }

  const stats = {
    products: await prisma.product.count(),
    sales: await prisma.sale.count(),
    customers: await prisma.customer.count(),
    suppliers: await prisma.supplier.count(),
    expenses: await prisma.expense.count(),
    deliveries: await prisma.delivery.count(),
  };

  console.log('\n✅ Seed completed!\n');
  console.log('📊 Demo data added:');
  console.log(`   Products:    ${stats.products}`);
  console.log(`   Sales:       ${stats.sales}`);
  console.log(`   Customers:   ${stats.customers}`);
  console.log(`   Suppliers:   ${stats.suppliers}`);
  console.log(`   Expenses:    ${stats.expenses}`);
  console.log(`   Deliveries:  ${stats.deliveries}`);
  console.log(`   Branches:    2 (Kampala HQ + Entebbe)`);
  console.log(`\n🔑 Password (all users): ${DEFAULT_PASSWORD}`);
  console.log('\n👤 Login: admin@possystem.ug\n');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
