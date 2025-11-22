export interface User {
  id: string;
  email: string;
  displayName?: string;
  role?: "admin" | "manager" | "staff";
  createdAt: Date;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  unitOfMeasure: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Stock {
  id: string;
  productId: string;
  warehouseId: string;
  locationId: string;
  quantity: number;
  availableQuantity: number;
  reservedQuantity: number;
  costPerUnit: number;
  updatedAt: Date;
}

export interface Warehouse {
  id: string;
  name: string;
  shortCode: string;
  address: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Location {
  id: string;
  name: string;
  shortCode: string;
  warehouseId: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type ReceiptStatus = "Draft" | "Ready" | "Done";
export type DeliveryStatus = "Draft" | "Waiting" | "Ready" | "Done";
export type MoveStatus = "Draft" | "Ready" | "Done";

export interface Receipt {
  id: string;
  reference: string;
  from: string; // vendor/contact
  to: string; // warehouse/location
  contactId?: string;
  scheduleDate?: Date;
  status: ReceiptStatus;
  responsible: string; // user ID
  products: ReceiptProduct[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ReceiptProduct {
  productId: string;
  quantity: number;
  receivedQuantity?: number;
}

export interface Delivery {
  id: string;
  reference: string;
  from: string; // warehouse/location
  to: string; // vendor/customer
  deliveryAddress?: string;
  contactId?: string;
  scheduleDate?: Date;
  status: DeliveryStatus;
  operationType?: string;
  responsible: string; // user ID
  products: DeliveryProduct[];
  createdAt: Date;
  updatedAt: Date;
}

export interface DeliveryProduct {
  productId: string;
  quantity: number;
  deliveredQuantity?: number;
}

export interface InternalTransfer {
  id: string;
  reference: string;
  fromLocation: string;
  toLocation: string;
  responsible: string;
  scheduleDate?: Date;
  status: MoveStatus;
  products: TransferProduct[];
  createdAt: Date;
  updatedAt: Date;
}

export interface TransferProduct {
  productId: string;
  quantity: number;
  transferredQuantity?: number;
}

export interface StockAdjustment {
  id: string;
  productId: string;
  locationId: string;
  reason: string;
  recordedQuantity: number;
  actualQuantity: number;
  difference: number;
  responsible: string;
  createdAt: Date;
}

export interface MoveHistory {
  id: string;
  date: Date;
  reference: string;
  type: "IN" | "OUT" | "TRANSFER" | "ADJUSTMENT";
  contact?: string;
  from: string;
  to: string;
  quantity: number;
  productId: string;
  productName: string;
  status: string;
}
