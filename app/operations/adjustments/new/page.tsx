"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { createStockAdjustment, getProducts, getLocations, getStock } from "@/lib/firebase/services";
import { getCurrentUser } from "@/lib/firebase/auth";
import { motion } from "framer-motion";
import { ArrowLeft, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { Product, Location, Stock } from "@/types";

export default function NewAdjustmentPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    productId: "",
    locationId: "",
    recordedQuantity: "",
    actualQuantity: "",
    reason: "",
    responsible: "",
  });
  const [products, setProducts] = useState<Product[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [stock, setStock] = useState<Stock[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadData();
    const user = getCurrentUser();
    if (user) {
      setFormData((prev) => ({ ...prev, responsible: user.uid }));
    }
  }, [formData.productId, formData.locationId]);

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

  const getCurrentStock = () => {
    if (!formData.productId || !formData.locationId) return null;
    return stock.find(
      (s) => s.productId === formData.productId && s.locationId === formData.locationId
    );
  };

  const currentStock = getCurrentStock();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (!formData.productId || !formData.locationId || !formData.actualQuantity || !formData.reason) {
        throw new Error("Please fill in all required fields");
      }

      const recorded = currentStock ? currentStock.quantity : 0;
      const actual = parseInt(formData.actualQuantity);

      if (isNaN(actual) || actual < 0) {
        throw new Error("Actual quantity must be a valid positive number");
      }

      await createStockAdjustment({
        productId: formData.productId,
        locationId: formData.locationId,
        recordedQuantity: recorded,
        actualQuantity: actual,
        difference: actual - recorded,
        reason: formData.reason,
        responsible: formData.responsible,
      });

      router.push("/operations/adjustments");
    } catch (err: any) {
      setError(err.message || "Failed to create adjustment");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/operations/adjustments">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">New Stock Adjustment</h1>
            <p className="text-gray-400">Fix stock count mismatches</p>
          </div>
        </div>

        <Card className="p-6 max-w-2xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Product</label>
              <select
                value={formData.productId}
                onChange={(e) => {
                  setFormData({ ...formData, productId: e.target.value });
                  const productStock = stock.find(
                    (s) => s.productId === e.target.value && s.locationId === formData.locationId
                  );
                  setFormData((prev) => ({
                    ...prev,
                    productId: e.target.value,
                    recordedQuantity: productStock ? productStock.quantity.toString() : "0",
                  }));
                }}
                className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              >
                <option value="">Select product</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    [{product.sku}] {product.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Location</label>
              <select
                value={formData.locationId}
                onChange={(e) => {
                  setFormData({ ...formData, locationId: e.target.value });
                  const productStock = stock.find(
                    (s) => s.productId === formData.productId && s.locationId === e.target.value
                  );
                  setFormData((prev) => ({
                    ...prev,
                    locationId: e.target.value,
                    recordedQuantity: productStock ? productStock.quantity.toString() : "0",
                  }));
                }}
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
              label="Recorded Quantity (System)"
              type="number"
              value={formData.recordedQuantity}
              readOnly
              placeholder="Current system quantity"
            />

            <Input
              label="Actual Quantity (Physical Count)"
              type="number"
              value={formData.actualQuantity}
              onChange={(e) => setFormData({ ...formData, actualQuantity: e.target.value })}
              placeholder="Enter physical count"
              min="0"
              required
            />

            {formData.recordedQuantity && formData.actualQuantity && (
              <div className="p-3 bg-gray-700 rounded-lg">
                <p className="text-sm text-gray-400 mb-1">Difference</p>
                <p className={`text-lg font-semibold ${
                  parseInt(formData.actualQuantity) > parseInt(formData.recordedQuantity || "0")
                    ? "text-green-400"
                    : parseInt(formData.actualQuantity) < parseInt(formData.recordedQuantity || "0")
                    ? "text-red-400"
                    : "text-white"
                }`}>
                  {parseInt(formData.actualQuantity) > parseInt(formData.recordedQuantity || "0") ? "+" : ""}
                  {parseInt(formData.actualQuantity) - parseInt(formData.recordedQuantity || "0")}
                </p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Reason</label>
              <textarea
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                placeholder="Enter reason for adjustment (e.g., damaged goods, found items, etc.)"
                rows={4}
                className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
                required
              />
            </div>

            <Input
              label="Responsible"
              value={formData.responsible}
              readOnly
              placeholder="Auto-filled with current user"
            />

            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 text-sm"
              >
                {error}
              </motion.div>
            )}

            <div className="flex items-center gap-4 pt-4">
              <Button type="submit" isLoading={isLoading} className="flex-1">
                <SlidersHorizontal className="w-4 h-4 mr-2" />
                Create Adjustment
              </Button>
              <Link href="/operations/adjustments">
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </Link>
            </div>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  );
}
