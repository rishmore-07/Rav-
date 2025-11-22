"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { createInternalTransfer, getProducts, getLocations, getStock } from "@/lib/firebase/services";
import { getCurrentUser } from "@/lib/firebase/auth";
import { motion } from "framer-motion";
import { ArrowLeft, Move, Plus, Trash2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { Product, Location, TransferProduct, Stock } from "@/types";

export default function NewTransferPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    fromLocation: "",
    toLocation: "",
    scheduleDate: "",
    responsible: "",
  });
  const [products, setProducts] = useState<Product[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [stock, setStock] = useState<Stock[]>([]);
  const [transferProducts, setTransferProducts] = useState<TransferProduct[]>([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantity, setQuantity] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadData();
    const user = getCurrentUser();
    if (user) {
      setFormData((prev) => ({ ...prev, responsible: user.uid }));
    }
  }, []);

  const loadData = async () => {
    try {
      const [productsData, locationsData, stockData] = await Promise.all([
        getProducts(),
        getLocations(),
        getStock(),
      ]);
      setProducts(productsData);
      setLocations(locationsData);
      setStock(stockData);
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  const checkStockAvailability = (productId: string, locationId: string, qty: number): boolean => {
    const productStock = stock.find(
      (s) => s.productId === productId && s.locationId === locationId
    );
    return productStock ? productStock.availableQuantity >= qty : false;
  };

  const addProduct = () => {
    if (!selectedProduct || !quantity || !formData.fromLocation) {
      setError("Please select product, enter quantity, and select source location");
      return;
    }

    if (formData.fromLocation === formData.toLocation && formData.toLocation) {
      setError("Source and destination locations cannot be the same");
      return;
    }

    const qty = parseInt(quantity);
    if (!checkStockAvailability(selectedProduct, formData.fromLocation, qty)) {
      setError("Insufficient stock available for this product at the selected location");
      return;
    }

    const existingIndex = transferProducts.findIndex((p) => p.productId === selectedProduct);
    if (existingIndex >= 0) {
      setTransferProducts((prev) =>
        prev.map((p, i) =>
          i === existingIndex ? { ...p, quantity: p.quantity + qty } : p
        )
      );
    } else {
      setTransferProducts((prev) => [
        ...prev,
        { productId: selectedProduct, quantity: qty },
      ]);
    }

    setSelectedProduct("");
    setQuantity("");
    setError("");
  };

  const removeProduct = (index: number) => {
    setTransferProducts((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (!formData.fromLocation || !formData.toLocation || transferProducts.length === 0) {
        throw new Error("Please fill in all required fields and add at least one product");
      }

      if (formData.fromLocation === formData.toLocation) {
        throw new Error("Source and destination locations cannot be the same");
      }

      // Check stock for all products
      for (const product of transferProducts) {
        if (!checkStockAvailability(product.productId, formData.fromLocation, product.quantity)) {
          throw new Error(`Insufficient stock for product: ${products.find(p => p.id === product.productId)?.name}`);
        }
      }

      const transferCount = 0; // TODO: Get actual count from database
      const reference = `TRANSFER/${(transferCount + 1).toString().padStart(3, "0")}`;

      await createInternalTransfer({
        reference,
        fromLocation: formData.fromLocation,
        toLocation: formData.toLocation,
        responsible: formData.responsible,
        scheduleDate: formData.scheduleDate ? new Date(formData.scheduleDate) : undefined,
        status: "Draft",
        products: transferProducts,
      });

      router.push("/operations/transfers");
    } catch (err: any) {
      setError(err.message || "Failed to create transfer");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/operations/transfers">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">New Internal Transfer</h1>
            <p className="text-gray-400">Move stock between locations</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">Transfer Details</h2>
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <span>Draft</span>
                <span>→</span>
                <span>Ready</span>
                <span>→</span>
                <span>Done</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  From Location
                </label>
                <select
                  value={formData.fromLocation}
                  onChange={(e) => setFormData({ ...formData, fromLocation: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                >
                  <option value="">Select source location</option>
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name} ({loc.shortCode})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  To Location
                </label>
                <select
                  value={formData.toLocation}
                  onChange={(e) => setFormData({ ...formData, toLocation: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                >
                  <option value="">Select destination location</option>
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name} ({loc.shortCode})
                    </option>
                  ))}
                </select>
              </div>

              <Input
                label="Schedule Date"
                type="date"
                value={formData.scheduleDate}
                onChange={(e) => setFormData({ ...formData, scheduleDate: e.target.value })}
              />

              <Input
                label="Responsible"
                value={formData.responsible}
                readOnly
                placeholder="Auto-filled with current user"
              />
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Products</h2>

            <div className="flex items-end gap-4 mb-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Product</label>
                <select
                  value={selectedProduct}
                  onChange={(e) => setSelectedProduct(e.target.value)}
                  disabled={!formData.fromLocation}
                  className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value="">Select product</option>
                  {products.map((product) => {
                    const productStock = stock.find(
                      (s) => s.productId === product.id && s.locationId === formData.fromLocation
                    );
                    return (
                      <option key={product.id} value={product.id}>
                        [{product.sku}] {product.name} (Available: {productStock?.availableQuantity || 0})
                      </option>
                    );
                  })}
                </select>
              </div>
              <div className="w-32">
                <Input
                  label="Quantity"
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="Qty"
                  min="1"
                />
              </div>
              <Button type="button" onClick={addProduct} disabled={!formData.fromLocation}>
                <Plus className="w-4 h-4 mr-2" />
                Add
              </Button>
            </div>

            {transferProducts.length > 0 && (
              <div className="space-y-2 mt-4">
                {transferProducts.map((tp, index) => {
                  const product = products.find((p) => p.id === tp.productId);
                  const productStock = stock.find(
                    (s) => s.productId === tp.productId && s.locationId === formData.fromLocation
                  );
                  const isLowStock = !productStock || productStock.availableQuantity < tp.quantity;

                  return (
                    <div
                      key={index}
                      className={`flex items-center justify-between p-3 rounded-lg ${
                        isLowStock ? "bg-red-500/10 border border-red-500/50" : "bg-gray-700"
                      }`}
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-white font-medium">
                            [{product?.sku}] {product?.name}
                          </p>
                          {isLowStock && (
                            <div className="flex items-center gap-1 text-red-400 text-sm">
                              <AlertCircle className="w-4 h-4" />
                              <span>Low stock</span>
                            </div>
                          )}
                        </div>
                        <p className="text-sm text-gray-400">
                          Quantity: {tp.quantity} | Available: {productStock?.availableQuantity || 0}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeProduct(index)}
                        className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-4 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400"
            >
              {error}
            </motion.div>
          )}

          <div className="flex items-center gap-4">
            <Button type="submit" isLoading={isLoading} className="flex-1">
              <Move className="w-4 h-4 mr-2" />
              Create Transfer
            </Button>
            <Link href="/operations/transfers">
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}