"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { motion } from "framer-motion";
import { Package, Search, Edit, TrendingUp, TrendingDown } from "lucide-react";
import { getStock, getProducts, getLocations } from "@/lib/firebase/services";
import { Stock, Product, Location } from "@/types";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";

export default function StockPage() {
  const [stock, setStock] = useState<Stock[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [stockData, productsData, locationsData] = await Promise.all([
        getStock(),
        getProducts(),
        getLocations(),
      ]);
      setStock(stockData);
      setProducts(productsData);
      setLocations(locationsData);
    } catch (error) {
      console.error("Error loading stock:", error);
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

  const filteredStock = stock.filter((s) => {
    const productName = getProductName(s.productId).toLowerCase();
    const locationName = getLocationName(s.locationId).toLowerCase();
    return (
      productName.includes(searchTerm.toLowerCase()) ||
      locationName.includes(searchTerm.toLowerCase())
    );
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Stock</h1>
            <p className="text-gray-400">View and update stock levels per location</p>
          </div>
        </div>

        <Card className="p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by product or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12 text-gray-400">Loading stock...</div>
          ) : filteredStock.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Package className="w-12 h-12 mx-auto mb-4 text-gray-600" />
              <p>No stock records found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">Product</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">Location</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-300">Per Unit Cost</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-300">On Hand</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-300">Free to Use</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-300">Reserved</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-300">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStock.map((s, index) => {
                    const isLowStock = s.availableQuantity < 10;
                    return (
                      <motion.tr
                        key={s.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className={`border-b border-gray-700 hover:bg-gray-800/50 transition-colors ${
                          isLowStock ? "bg-red-500/5" : ""
                        }`}
                      >
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary-500/20 rounded-lg flex items-center justify-center">
                              <Package className="w-5 h-5 text-primary-400" />
                            </div>
                            <div>
                              <p className="text-white font-medium">{getProductName(s.productId)}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-gray-300">{getLocationName(s.locationId)}</td>
                        <td className="py-4 px-4 text-right text-gray-300">
                          {formatCurrency(s.costPerUnit || 0)}
                        </td>
                        <td className="py-4 px-4 text-right">
                          <span className={isLowStock ? "text-red-400 font-semibold" : "text-white"}>
                            {s.quantity}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <span className={isLowStock ? "text-red-400 font-semibold" : "text-gray-300"}>
                            {s.availableQuantity}
                          </span>
                          {isLowStock && (
                            <TrendingDown className="w-4 h-4 inline-block ml-2 text-red-400" />
                          )}
                        </td>
                        <td className="py-4 px-4 text-right text-gray-400">{s.reservedQuantity || 0}</td>
                        <td className="py-4 px-4">
                          <div className="flex items-center justify-end gap-2">
                            <Link href={`/stock/${s.id}/edit`}>
                              <button className="p-2 text-gray-400 hover:text-primary-400 hover:bg-gray-700 rounded-lg transition-colors">
                                <Edit className="w-4 h-4" />
                              </button>
                            </Link>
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
