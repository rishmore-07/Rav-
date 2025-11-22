"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Link from "next/link";
import { motion } from "framer-motion";
import { Plus, Search, SlidersHorizontal, TrendingUp, TrendingDown } from "lucide-react";
import { getStockAdjustments, getProducts, getLocations, getStock } from "@/lib/firebase/services";
import { StockAdjustment, Product, Location, Stock } from "@/types";
import { formatDate, formatCurrency } from "@/lib/utils";

export default function StockAdjustmentsPage() {
  const [adjustments, setAdjustments] = useState<StockAdjustment[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [adjustmentsData, productsData, locationsData] = await Promise.all([
        getStockAdjustments(),
        getProducts(),
        getLocations(),
      ]);
      setAdjustments(adjustmentsData);
      setProducts(productsData);
      setLocations(locationsData);
    } catch (error) {
      console.error("Error loading adjustments:", error);
    } finally {
      setLoading(false);
    }
  };

  const getProductName = (productId: string) => {
    return products.find((p) => p.id === productId)?.name || "Unknown Product";
  };

  const getLocationName = (locationId: string) => {
    return locations.find((l) => l.id === locationId)?.name || locationId;
  };

  const filteredAdjustments = adjustments.filter(
    (adj) =>
      getProductName(adj.productId).toLowerCase().includes(searchTerm.toLowerCase()) ||
      getLocationName(adj.locationId).toLowerCase().includes(searchTerm.toLowerCase()) ||
      adj.reason.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Inventory Adjustments</h1>
            <p className="text-gray-400">Fix mismatches between recorded and physical stock</p>
          </div>
          <Link href="/operations/adjustments/new">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              NEW
            </Button>
          </Link>
        </div>

        <Card className="p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by product, location, or reason..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12 text-gray-400">Loading adjustments...</div>
          ) : filteredAdjustments.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <SlidersHorizontal className="w-12 h-12 mx-auto mb-4 text-gray-600" />
              <p>No stock adjustments found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">Date</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">Product</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">Location</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">Reason</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-300">Recorded</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-300">Actual</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-300">Difference</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAdjustments.map((adj, index) => {
                    const isIncrease = adj.difference > 0;
                    return (
                      <motion.tr
                        key={adj.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="border-b border-gray-700 hover:bg-gray-800/50 transition-colors"
                      >
                        <td className="py-4 px-4 text-gray-300">{formatDate(adj.createdAt)}</td>
                        <td className="py-4 px-4 text-white">{getProductName(adj.productId)}</td>
                        <td className="py-4 px-4 text-gray-300">{getLocationName(adj.locationId)}</td>
                        <td className="py-4 px-4 text-gray-300">{adj.reason}</td>
                        <td className="py-4 px-4 text-right text-gray-300">{adj.recordedQuantity}</td>
                        <td className="py-4 px-4 text-right text-white font-medium">{adj.actualQuantity}</td>
                        <td className="py-4 px-4 text-right">
                          <div className={`flex items-center justify-end gap-1 ${
                            isIncrease ? "text-green-400" : "text-red-400"
                          }`}>
                            {isIncrease ? (
                              <TrendingUp className="w-4 h-4" />
                            ) : (
                              <TrendingDown className="w-4 h-4" />
                            )}
                            <span className="font-medium">
                              {isIncrease ? "+" : ""}{adj.difference}
                            </span>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
}