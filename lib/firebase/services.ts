import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  writeBatch,
  increment,
} from "firebase/firestore";
import { createInternalTransfer, getInternalTransfers, updateInternalTransferStatus } from "./transfers";
import { createStockAdjustment, getStockAdjustments } from "./transfers";
import { db } from "./config";
import {
  Product,
  Stock,
  Warehouse,
  Location,
  Receipt,
  Delivery,
  InternalTransfer,
  StockAdjustment,
  MoveHistory,
} from "@/types";

// Products
export const createProduct = async (product: Omit<Product, "id" | "createdAt" | "updatedAt">): Promise<string> => {
  const docRef = await addDoc(collection(db, "products"), {
    ...product,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });
  return docRef.id;
};

export const getProducts = async (): Promise<Product[]> => {
  const snapshot = await getDocs(collection(db, "products"));
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate(),
    updatedAt: doc.data().updatedAt?.toDate(),
  })) as Product[];
};

export const getProduct = async (id: string): Promise<Product | null> => {
  const docSnap = await getDoc(doc(db, "products", id));
  if (!docSnap.exists()) return null;
  return {
    id: docSnap.id,
    ...docSnap.data(),
    createdAt: docSnap.data().createdAt?.toDate(),
    updatedAt: docSnap.data().updatedAt?.toDate(),
  } as Product;
};

export const updateProduct = async (id: string, data: Partial<Product>): Promise<void> => {
  await updateDoc(doc(db, "products", id), {
    ...data,
    updatedAt: Timestamp.now(),
  });
};

// Warehouses
export const createWarehouse = async (warehouse: Omit<Warehouse, "id" | "createdAt" | "updatedAt">): Promise<string> => {
  const docRef = await addDoc(collection(db, "warehouses"), {
    ...warehouse,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });
  return docRef.id;
};

export const getWarehouses = async (): Promise<Warehouse[]> => {
  const snapshot = await getDocs(collection(db, "warehouses"));
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate(),
    updatedAt: doc.data().updatedAt?.toDate(),
  })) as Warehouse[];
};

// Locations
export const createLocation = async (location: Omit<Location, "id" | "createdAt" | "updatedAt">): Promise<string> => {
  const docRef = await addDoc(collection(db, "locations"), {
    ...location,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });
  return docRef.id;
};

export const getLocations = async (warehouseId?: string): Promise<Location[]> => {
  let q = query(collection(db, "locations"), orderBy("name"));
  if (warehouseId) {
    q = query(collection(db, "locations"), where("warehouseId", "==", warehouseId));
  }
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate(),
    updatedAt: doc.data().updatedAt?.toDate(),
  })) as Location[];
};

// Stock
export const getStock = async (productId?: string, locationId?: string): Promise<Stock[]> => {
  let q = query(collection(db, "stock"));
  if (productId) {
    q = query(collection(db, "stock"), where("productId", "==", productId));
  }
  if (locationId) {
    q = query(collection(db, "stock"), where("locationId", "==", locationId));
  }
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    updatedAt: doc.data().updatedAt?.toDate(),
  })) as Stock[];
};

export const updateStock = async (
  productId: string,
  locationId: string,
  quantityChange: number,
  costPerUnit?: number
): Promise<void> => {
  const stockRef = doc(db, "stock", `${productId}_${locationId}`);
  const stockSnap = await getDoc(stockRef);

  if (stockSnap.exists()) {
    const current = stockSnap.data();
    await updateDoc(stockRef, {
      quantity: increment(quantityChange),
      availableQuantity: increment(quantityChange),
      costPerUnit: costPerUnit !== undefined ? costPerUnit : current.costPerUnit,
      updatedAt: Timestamp.now(),
    });
  } else {
    // Create new stock entry
    await setDoc(stockRef, {
      productId,
      locationId,
      quantity: quantityChange,
      availableQuantity: quantityChange,
      reservedQuantity: 0,
      costPerUnit: costPerUnit || 0,
      updatedAt: Timestamp.now(),
    });
  }
};

// Receipts
export const createReceipt = async (receipt: Omit<Receipt, "id" | "createdAt" | "updatedAt">): Promise<string> => {
  const docRef = await addDoc(collection(db, "receipts"), {
    ...receipt,
    scheduleDate: receipt.scheduleDate ? Timestamp.fromDate(receipt.scheduleDate) : null,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });
  return docRef.id;
};

export const getReceipts = async (status?: Receipt["status"]): Promise<Receipt[]> => {
  let q = query(collection(db, "receipts"), orderBy("createdAt", "desc"));
  if (status) {
    q = query(collection(db, "receipts"), where("status", "==", status), orderBy("createdAt", "desc"));
  }
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    scheduleDate: doc.data().scheduleDate?.toDate(),
    createdAt: doc.data().createdAt?.toDate(),
    updatedAt: doc.data().updatedAt?.toDate(),
  })) as Receipt[];
};

export const updateReceiptStatus = async (id: string, status: Receipt["status"]): Promise<void> => {
  const receiptRef = doc(db, "receipts", id);
  const receiptSnap = await getDoc(receiptRef);
  
  if (!receiptSnap.exists()) throw new Error("Receipt not found");

  const receipt = { id: receiptSnap.id, ...receiptSnap.data() } as Receipt;

  // If moving to Done, update stock
  if (status === "Done" && receipt.status !== "Done") {
    const batch = writeBatch(db);
    for (const product of receipt.products) {
      const stockRef = doc(db, "stock", `${product.productId}_${receipt.to}`);
      const stockSnap = await getDoc(stockRef);
      const qty = product.receivedQuantity || product.quantity;

      if (stockSnap.exists()) {
        batch.update(stockRef, {
          quantity: increment(qty),
          availableQuantity: increment(qty),
          updatedAt: Timestamp.now(),
        });
      } else {
        batch.set(stockRef, {
          productId: product.productId,
          locationId: receipt.to,
          quantity: qty,
          availableQuantity: qty,
          reservedQuantity: 0,
          costPerUnit: 0,
          updatedAt: Timestamp.now(),
        });
      }
    }
    await batch.commit();
  }

  await updateDoc(receiptRef, {
    status,
    updatedAt: Timestamp.now(),
  });
};

// Deliveries
export const createDelivery = async (delivery: Omit<Delivery, "id" | "createdAt" | "updatedAt">): Promise<string> => {
  const docRef = await addDoc(collection(db, "deliveries"), {
    ...delivery,
    scheduleDate: delivery.scheduleDate ? Timestamp.fromDate(delivery.scheduleDate) : null,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });
  return docRef.id;
};

export const getDeliveries = async (status?: Delivery["status"]): Promise<Delivery[]> => {
  let q = query(collection(db, "deliveries"), orderBy("createdAt", "desc"));
  if (status) {
    q = query(collection(db, "deliveries"), where("status", "==", status), orderBy("createdAt", "desc"));
  }
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    scheduleDate: doc.data().scheduleDate?.toDate(),
    createdAt: doc.data().createdAt?.toDate(),
    updatedAt: doc.data().updatedAt?.toDate(),
  })) as Delivery[];
};

export const updateDeliveryStatus = async (id: string, status: Delivery["status"]): Promise<void> => {
  const deliveryRef = doc(db, "deliveries", id);
  const deliverySnap = await getDoc(deliveryRef);
  
  if (!deliverySnap.exists()) throw new Error("Delivery not found");

  const delivery = { id: deliverySnap.id, ...deliverySnap.data() } as Delivery;

  // If moving to Done, decrease stock
  if (status === "Done" && delivery.status !== "Done") {
    const batch = writeBatch(db);
    for (const product of delivery.products) {
      const qty = product.deliveredQuantity || product.quantity;
      const stockRef = doc(db, "stock", `${product.productId}_${delivery.from}`);
      const stockSnap = await getDoc(stockRef);

      if (stockSnap.exists()) {
        batch.update(stockRef, {
          quantity: increment(-qty),
          availableQuantity: increment(-qty),
          updatedAt: Timestamp.now(),
        });
      }
    }
    await batch.commit();
  }

  await updateDoc(deliveryRef, {
    status,
    updatedAt: Timestamp.now(),
  });
};

// Internal Transfers are implemented in ./transfers.ts and re-exported below.

// Stock Adjustments are implemented in ./transfers.ts and re-exported below.

// Move History
export const createMoveHistory = async (move: Omit<MoveHistory, "id">): Promise<string> => {
  const docRef = await addDoc(collection(db, "moveHistory"), {
    ...move,
    date: Timestamp.fromDate(move.date),
  });
  return docRef.id;
};

export const getMoveHistory = async (): Promise<MoveHistory[]> => {
  const snapshot = await getDocs(query(collection(db, "moveHistory"), orderBy("date", "desc")));
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    date: doc.data().date?.toDate(),
  })) as MoveHistory[];
};

// Export internal transfer and adjustment functions
export { createInternalTransfer, getInternalTransfers, updateInternalTransferStatus };
export { createStockAdjustment, getStockAdjustments };
