// Lightweight in-memory mock services to replace Firebase during migration.
// These provide simple seeded data and CRUD-like functions so the UI can
// render and the app remains usable without a real backend.

type ID = string;

function id(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

// Seed data
const products: any[] = Array.from({ length: 8 }).map((_, i) => ({
  id: id("prod"),
  name: `Product ${i + 1}`,
  sku: `P-${1000 + i}`,
  description: `Sample product ${i + 1}`,
  createdAt: new Date(),
  updatedAt: new Date(),
}));

const warehouses: any[] = [
  { id: id("wh"), name: "Main Warehouse", address: "123 Warehouse St" },
  { id: id("wh"), name: "Secondary Warehouse", address: "456 Storage Ave" },
];

const locations: any[] = [
  { id: id("loc"), warehouseId: warehouses[0].id, name: "Aisle 1" },
  { id: id("loc"), warehouseId: warehouses[0].id, name: "Aisle 2" },
  { id: id("loc"), warehouseId: warehouses[1].id, name: "Backroom" },
];

const stock: any[] = products.flatMap((p, idx) => {
  return [
    {
      id: id("stock"),
      productId: p.id,
      locationId: locations[idx % locations.length].id,
      quantity: 10 + idx * 3,
      availableQuantity: 10 + idx * 3,
      reservedQuantity: 0,
      costPerUnit: 5 + idx,
      updatedAt: new Date(),
    },
  ];
});

const receipts: any[] = Array.from({ length: 4 }).map((_, i) => ({
  id: id("rec"),
  reference: `RCPT-${200 + i}`,
  to: locations[i % locations.length].id,
  scheduleDate: new Date(),
  status: i % 2 === 0 ? "Draft" : "Ready",
  products: [
    { productId: products[i % products.length].id, quantity: 5 + i, receivedQuantity: 0 },
  ],
  createdAt: new Date(),
  updatedAt: new Date(),
}));

const deliveries: any[] = Array.from({ length: 3 }).map((_, i) => ({
  id: id("del"),
  reference: `DLV-${300 + i}`,
  from: locations[i % locations.length].id,
  scheduleDate: new Date(),
  status: i % 2 === 0 ? "Waiting" : "Ready",
  products: [
    { productId: products[i % products.length].id, quantity: 2 + i, deliveredQuantity: 0 },
  ],
  createdAt: new Date(),
  updatedAt: new Date(),
}));

const internalTransfers: any[] = [];
const stockAdjustments: any[] = [];
const moveHistory: any[] = [];

// Exported service functions (async to match original signatures)
export const getProducts = async () => products;
export const getProduct = async (id: ID) => products.find((p) => p.id === id) || null;
export const createProduct = async (data: any) => {
  const p = { id: id("prod"), ...data, createdAt: new Date(), updatedAt: new Date() };
  products.push(p);
  return p.id;
};

export const getWarehouses = async () => warehouses;
export const createWarehouse = async (data: any) => {
  const w = { id: id("wh"), ...data };
  warehouses.push(w);
  return w.id;
};

export const getLocations = async (warehouseId?: string) =>
  warehouseId ? locations.filter((l) => l.warehouseId === warehouseId) : locations;
export const createLocation = async (data: any) => {
  const l = { id: id("loc"), ...data };
  locations.push(l);
  return l.id;
};

export const getStock = async (productId?: string, locationId?: string) =>
  stock.filter((s) => (productId ? s.productId === productId : true) && (locationId ? s.locationId === locationId : true));
export const updateStock = async (productId: string, locationId: string, quantityChange: number, costPerUnit?: number) => {
  const key = (p: any, l: any) => p === productId && l === locationId;
  const existing = stock.find((s) => key(s.productId, s.locationId));
  if (existing) {
    existing.quantity += quantityChange;
    existing.availableQuantity += quantityChange;
    existing.costPerUnit = costPerUnit ?? existing.costPerUnit;
    existing.updatedAt = new Date();
  } else {
    const s = { id: id("stock"), productId, locationId, quantity: quantityChange, availableQuantity: quantityChange, reservedQuantity: 0, costPerUnit: costPerUnit || 0, updatedAt: new Date() };
    stock.push(s);
  }
};

export const createReceipt = async (receipt: any) => {
  const r = { id: id("rec"), ...receipt, createdAt: new Date(), updatedAt: new Date() };
  receipts.push(r);
  return r.id;
};
export const getReceipts = async (status?: string) => (status ? receipts.filter((r) => r.status === status) : receipts);
export const updateReceiptStatus = async (id: ID, status: string) => {
  const r = receipts.find((x) => x.id === id);
  if (!r) throw new Error("Receipt not found");
  r.status = status;
  r.updatedAt = new Date();
};

export const createDelivery = async (delivery: any) => {
  const d = { id: id("del"), ...delivery, createdAt: new Date(), updatedAt: new Date() };
  deliveries.push(d);
  return d.id;
};
export const getDeliveries = async (status?: string) => (status ? deliveries.filter((d) => d.status === status) : deliveries);
export const updateDeliveryStatus = async (id: ID, status: string) => {
  const d = deliveries.find((x) => x.id === id);
  if (!d) throw new Error("Delivery not found");
  d.status = status;
  d.updatedAt = new Date();
};

export const createInternalTransfer = async (t: any) => {
  const it = { id: id("it"), ...t, createdAt: new Date(), updatedAt: new Date() };
  internalTransfers.push(it);
  return it.id;
};
export const getInternalTransfers = async (status?: string) => (status ? internalTransfers.filter((t) => t.status === status) : internalTransfers);
export const updateInternalTransferStatus = async (id: ID, status: string) => {
  const t = internalTransfers.find((x) => x.id === id);
  if (!t) throw new Error("Transfer not found");
  t.status = status;
};

export const createStockAdjustment = async (a: any) => {
  const adj = { id: id("adj"), ...a, createdAt: new Date() };
  stockAdjustments.push(adj);
  // naive stock update
  await updateStock(a.productId, a.locationId, a.actualQuantity - (a.previousQuantity ?? 0));
  return adj.id;
};
export const getStockAdjustments = async () => stockAdjustments;

export const createMoveHistory = async (m: any) => {
  const mh = { id: id("mh"), ...m, date: m.date ?? new Date() };
  moveHistory.push(mh);
  return mh.id;
};
export const getMoveHistory = async () => moveHistory.sort((a, b) => +new Date(b.date) - +new Date(a.date));

// Export default object for compatibility
export default {
  getProducts,
  getProduct,
  createProduct,
  getWarehouses,
  createWarehouse,
  getLocations,
  createLocation,
  getStock,
  updateStock,
  createReceipt,
  getReceipts,
  updateReceiptStatus,
  createDelivery,
  getDeliveries,
  updateDeliveryStatus,
  createInternalTransfer,
  getInternalTransfers,
  updateInternalTransferStatus,
  createStockAdjustment,
  getStockAdjustments,
  createMoveHistory,
  getMoveHistory,
};
