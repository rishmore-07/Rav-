"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { createReceipt, getProducts, getWarehouses, getLocations } from "@/lib/firebase/services";
import { getCurrentUser } from "@/lib/firebase/auth";
import { generateReference } from "@/lib/utils";
import { motion } from "framer-motion";
import { ArrowLeft, Receipt, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { Product, Warehouse, Location, ReceiptProduct } from "@/types";

export default function NewReceiptPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    from: "",
    to: "",
    contactId: "",
    scheduleDate: "",
    responsible: "",
  });
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [receiptProducts, setReceiptProducts] = useState<ReceiptProduct[]>([]);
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
      const [productsData, warehousesData, locationsData] = await Promise.all([
        getProducts(),
        getWarehouses(),
        getLocations(),
      ]);
      setProducts(productsData);
      setWarehouses(warehousesData);
      setLocations(locationsData);
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  const addProduct = () => {
    if (!selectedProduct || !quantity) {
      setError("Please select a product and enter quantity");
      return;
    }

    const existingIndex = receiptProducts.findIndex((p) => p.productId === selectedProduct);
    if (existingIndex >= 0) {
      setReceiptProducts((prev) =>
        prev.map((p, i) =>
          i === existingIndex ? { ...p, quantity: p.quantity + parseInt(quantity) } : p
        )
      );
    } else {
      setReceiptProducts((prev) => [
        ...prev,
        { productId: selectedProduct, quantity: parseInt(quantity) },
      ]);
    }

    setSelectedProduct("");
    setQuantity("");
    setError("");
  };

  const removeProduct = (index: number) => {
    setReceiptProducts((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (!formData.from || !formData.to || receiptProducts.length === 0) {
        throw new Error("Please fill in all required fields and add at least one product");
      }

      const warehouse = warehouses.find((w) => w.id === formData.to) || warehouses[0];
      const receiptCount = 0; // TODO: Get actual count from database
      const reference = generateReference(warehouse?.shortCode || "WH", "IN", receiptCount + 1);

      await createReceipt({
        reference,
        from: formData.from,
        to: formData.to,
        contactId: formData.contactId || undefined,
        scheduleDate: formData.scheduleDate ? new Date(formData.scheduleDate) : undefined,
        status: "Draft",
        responsible: formData.responsible,
        products: receiptProducts,
      });

      router.push("/operations/receipts");
    } catch (err: any) {
      setError(err.message || "Failed to create receipt");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/operations/receipts">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">New Receipt</h1>
            <p className="text-gray-400">Create a new receipt for incoming stock</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">Receipt Details</h2>
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <span className={formData.from && formData.to ? "text-primary-400" : ""}>
                  Draft
                </span>
                <span>→</span>
                <span>Ready</span>
                <span>→</span>
                <span>Done</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Input
                label="Receive From"
                value={formData.from}
                onChange={(e) => setFormData({ ...formData, from: e.target.value })}
                placeholder="Vendor or supplier name"
                required
              />

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  To Location
                </label>
                <select
                  value={formData.to}
                  onChange={(e) => setFormData({ ...formData, to: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                >
                  <option value="">Select location</option>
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
                  className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Select product</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      [{product.sku}] {product.name}
                    </option>
                  ))}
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
              <Button type="button" onClick={addProduct}>
                <Plus className="w-4 h-4 mr-2" />
                Add
              </Button>
            </div>

            {receiptProducts.length > 0 && (
              <div className="space-y-2 mt-4">
                {receiptProducts.map((rp, index) => {
                  const product = products.find((p) => p.id === rp.productId);
                  return (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-gray-700 rounded-lg"
                    >
                      <div>
                        <p className="text-white font-medium">
                          [{product?.sku}] {product?.name}
                        </p>
                        <p className="text-sm text-gray-400">Quantity: {rp.quantity}</p>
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
              <Receipt className="w-4 h-4 mr-2" />
              Create Receipt
            </Button>
            <Link href="/operations/receipts">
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
