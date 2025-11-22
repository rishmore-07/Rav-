import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  query,
  where,
  orderBy,
  Timestamp,
  writeBatch,
  increment,
} from "firebase/firestore";
import { db } from "./config";
import { InternalTransfer, StockAdjustment, MoveHistory } from "@/types";

// Internal Transfers
export const createInternalTransfer = async (
  transfer: Omit<InternalTransfer, "id" | "createdAt" | "updatedAt">
): Promise<string> => {
  const docRef = await addDoc(collection(db, "internalTransfers"), {
    ...transfer,
    scheduleDate: transfer.scheduleDate ? Timestamp.fromDate(transfer.scheduleDate) : null,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });
  return docRef.id;
};

export const getInternalTransfers = async (status?: string): Promise<InternalTransfer[]> => {
  let q = query(collection(db, "internalTransfers"), orderBy("createdAt", "desc"));
  if (status) {
    q = query(collection(db, "internalTransfers"), where("status", "==", status), orderBy("createdAt", "desc"));
  }
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    scheduleDate: doc.data().scheduleDate?.toDate(),
    createdAt: doc.data().createdAt?.toDate(),
    updatedAt: doc.data().updatedAt?.toDate(),
  })) as InternalTransfer[];
};

export const updateInternalTransferStatus = async (
  id: string,
  status: "Draft" | "Ready" | "Done"
): Promise<void> => {
  const transferRef = doc(db, "internalTransfers", id);
  const transferSnap = await getDoc(transferRef);

  if (!transferSnap.exists()) throw new Error("Transfer not found");

  const transfer = { id: transferSnap.id, ...transferSnap.data() } as InternalTransfer;

  // If moving to Done, transfer stock
  if (status === "Done" && transfer.status !== "Done") {
    const batch = writeBatch(db);
    
    // Create move history entries
    for (const product of transfer.products) {
      const qty = product.transferredQuantity || product.quantity;
      
      // Decrease stock at source location
      const fromStockRef = doc(db, "stock", `${product.productId}_${transfer.fromLocation}`);
      const fromStockSnap = await getDoc(fromStockRef);

      if (fromStockSnap.exists()) {
        batch.update(fromStockRef, {
          quantity: increment(-qty),
          availableQuantity: increment(-qty),
          updatedAt: Timestamp.now(),
        });
      }

      // Increase stock at destination location
      const toStockRef = doc(db, "stock", `${product.productId}_${transfer.toLocation}`);
      const toStockSnap = await getDoc(toStockRef);

      if (toStockSnap.exists()) {
        batch.update(toStockRef, {
          quantity: increment(qty),
          availableQuantity: increment(qty),
          updatedAt: Timestamp.now(),
        });
      } else {
        // Create new stock entry at destination
        const fromStock = fromStockSnap.data();
        batch.set(toStockRef, {
          productId: product.productId,
          locationId: transfer.toLocation,
          quantity: qty,
          availableQuantity: qty,
          reservedQuantity: 0,
          costPerUnit: fromStock?.costPerUnit || 0,
          updatedAt: Timestamp.now(),
        });
      }

      // Create move history entry
      const moveHistoryRef = doc(collection(db, "moveHistory"));
      batch.set(moveHistoryRef, {
        date: Timestamp.now(),
        reference: transfer.reference,
        type: "TRANSFER",
        from: transfer.fromLocation,
        to: transfer.toLocation,
        quantity: qty,
        productId: product.productId,
        productName: "", // Will be filled by frontend
        status: "Done",
      });
    }

    await batch.commit();
  }

  await updateDoc(transferRef, {
    status,
    updatedAt: Timestamp.now(),
  });
};

// Stock Adjustments
export const createStockAdjustment = async (
  adjustment: Omit<StockAdjustment, "id" | "createdAt">
): Promise<string> => {
  const docRef = await addDoc(collection(db, "stockAdjustments"), {
    ...adjustment,
    createdAt: Timestamp.now(),
  });
  
  // Update stock
  const stockRef = doc(db, "stock", `${adjustment.productId}_${adjustment.locationId}`);
  const stockSnap = await getDoc(stockRef);

  if (stockSnap.exists()) {
    await updateDoc(stockRef, {
      quantity: adjustment.actualQuantity,
      availableQuantity: adjustment.actualQuantity,
      updatedAt: Timestamp.now(),
    });
  } else {
    // Create new stock entry
    await setDoc(stockRef, {
      productId: adjustment.productId,
      locationId: adjustment.locationId,
      quantity: adjustment.actualQuantity,
      availableQuantity: adjustment.actualQuantity,
      reservedQuantity: 0,
      costPerUnit: 0,
      updatedAt: Timestamp.now(),
    });
  }

  // Create move history entry
  await addDoc(collection(db, "moveHistory"), {
    date: Timestamp.now(),
    reference: `ADJ/${docRef.id}`,
    type: "ADJUSTMENT",
    from: adjustment.locationId,
    to: adjustment.locationId,
    quantity: Math.abs(adjustment.difference),
    productId: adjustment.productId,
    productName: "", // Will be filled by frontend
    status: "Done",
  });

  return docRef.id;
};

export const getStockAdjustments = async (): Promise<StockAdjustment[]> => {
  const snapshot = await getDocs(query(collection(db, "stockAdjustments"), orderBy("createdAt", "desc")));
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate(),
  })) as StockAdjustment[];
};

