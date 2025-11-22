"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { createDelivery, getProducts, getLocations, getStock } from "@/lib/firebase/services";
import { getCurrentUser } from "@/lib/firebase/auth";
import { generateReference } from "@/lib/utils";
import { motion } from "framer-motion";
import { ArrowLeft, Truck, Plus, Trash2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { Product, Location, DeliveryProduct, Stock } from "@/types";

export default function NewDeliveryPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    from: "",
    to: "",
    deliveryAddress: "",
    contactId: "",
    scheduleDate: "",
    operationType: "",
    responsible: "",
  });
  const [products, setProducts] = useState<Product[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [stock, setStock] = useState<Stock[]>([]);
  const [deliveryProducts, setDeliveryProducts] = useState<DeliveryProduct[]>([]);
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
    if (!selectedProduct || !quantity || !formData.from) {
      setError("Please select product, enter quantity, and select source location");
      return;
    }

    const qty = parseInt(quantity);
    if (!checkStockAvailability(selectedProduct, formData.from, qty)) {
      setError("Insufficient stock available for this product at the selected location");
      return;
    }

    const existingIndex = deliveryProducts.findIndex((p) => p.productId === selectedProduct);
    if (existingIndex >= 0) {
      setDeliveryProducts((prev) =>
        prev.map((p, i) =>
          i === existingIndex ? { ...p, quantity: p.quantity + qty } : p
        )
      );
    } else {
      setDeliveryProducts((prev) => [
        ...prev,
        { productId: selectedProduct, quantity: qty },
      ]);
    }

    setSelectedProduct("");
    setQuantity("");
    setError("");
  };

  const removeProduct = (index: number) => {
    setDeliveryProducts((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (!formData.from || !formData.to || deliveryProducts.length === 0) {
        throw new Error("Please fill in all required fields and add at least one product");
      }

      // Check stock for all products
      for (const product of deliveryProducts) {
        if (!checkStockAvailability(product.productId, formData.from, product.quantity)) {
          throw new Error(`Insufficient stock for product: ${products.find(p => p.id === product.productId)?.name}`);
        }
      }

      const location = locations.find((l) => l.id === formData.from);
      const deliveryCount = 0; // TODO: Get actual count from database
      const reference = generateReference(location?.shortCode || "WH", "OUT", deliveryCount + 1);

      await createDelivery({
        reference,
        from: formData.from,
        to: formData.to,
        deliveryAddress: formData.deliveryAddress || undefined,
        contactId: formData.contactId || undefined,
        scheduleDate: formData.scheduleDate ? new Date(formData.scheduleDate) : undefined,
        operationType: formData.operationType || undefined,
        status: "Draft",
        responsible: formData.responsible,
        products: deliveryProducts,
      });

      router.push("/operations/deliveries");
    } catch (err: any) {
      setError(err.message || "Failed to create delivery");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/operations/deliveries">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">New Delivery</h1>
            <p className="text-gray-400">Create a new delivery order for outgoing stock</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">Delivery Details</h2>
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <span className={formData.from && formData.to ? "text-primary-400" : ""}>
                  Draft
                </span>
                <span>→</span>
                <span>Waiting</span>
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
                  value={formData.from}
                  onChange={(e) => setFormData({ ...formData, from: e.target.value })}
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

              <Input
                label="Delivery Address"
                value={formData.deliveryAddress}
                onChange={(e) => setFormData({ ...formData, deliveryAddress: e.target.value })}
                placeholder="Enter delivery address"
              />

              <Input
                label="To (Customer/Vendor)"
                value={formData.to}
                onChange={(e) => setFormData({ ...formData, to: e.target.value })}
                placeholder="Customer or vendor name"
                required
              />

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  Operation Type
                </label>
                <select
                  value={formData.operationType}
                  onChange={(e) => setFormData({ ...formData, operationType: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Select operation type</option>
                  <option value="Customer Order">Customer Order</option>
                  <option value="Return">Return</option>
                  <option value="Transfer">Transfer</option>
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
                  {products.map((product) => {
                    const productStock = stock.find(
                      (s) => s.productId === product.id && s.locationId === formData.from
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
              <Button type="button" onClick={addProduct}>
                <Plus className="w-4 h-4 mr-2" />
                Add
              </Button>
            </div>

            {deliveryProducts.length > 0 && (
              <div className="space-y-2 mt-4">
                {deliveryProducts.map((dp, index) => {
                  const product = products.find((p) => p.id === dp.productId);
                  const productStock = stock.find(
                    (s) => s.productId === dp.productId && s.locationId === formData.from
                  );
                  const isLowStock = !productStock || productStock.availableQuantity < dp.quantity;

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
                          Quantity: {dp.quantity} | Available: {productStock?.availableQuantity || 0}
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
              <Truck className="w-4 h-4 mr-2" />
              Create Delivery
            </Button>
            <Link href="/operations/deliveries">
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
