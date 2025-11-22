"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Link from "next/link";
import { motion } from "framer-motion";
import { Plus, Search, Package, Edit, Trash2 } from "lucide-react";
import { getProducts, getStock } from "@/lib/firebase/services";
import { Product, Stock } from "@/types";
import { formatCurrency } from "@/lib/utils";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [stock, setStock] = useState<Stock[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [productsData, stockData] = await Promise.all([
        getProducts(),
        getStock(),
      ]);
      setProducts(productsData);
      setStock(stockData);
    } catch (error) {
      console.error("Error loading products:", error);
    } finally {
      setLoading(false);
    }
  };

  const getProductStock = (productId: string) => {
    const productStock = stock.filter((s) => s.productId === productId);
    const totalOnHand = productStock.reduce((sum, s) => sum + s.quantity, 0);
    const totalAvailable = productStock.reduce((sum, s) => sum + s.availableQuantity, 0);
    const avgCost = productStock.length > 0
      ? productStock.reduce((sum, s) => sum + (s.costPerUnit || 0), 0) / productStock.length
      : 0;
    return { totalOnHand, totalAvailable, avgCost };
  };

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Products</h1>
            <p className="text-gray-400">Manage your product inventory</p>
          </div>
          <Link href="/products/new">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              New Product
            </Button>
          </Link>
        </div>

        <Card className="p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search products by name or SKU..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12 text-gray-400">Loading products...</div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Package className="w-12 h-12 mx-auto mb-4 text-gray-600" />
              <p>No products found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">Product</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">SKU</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">Category</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-300">Per Unit Cost</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-300">On Hand</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-300">Free to Use</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-300">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product, index) => {
                    const stockInfo = getProductStock(product.id);
                    const isLowStock = stockInfo.totalAvailable < 10;

                    return (
                      <motion.tr
                        key={product.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="border-b border-gray-700 hover:bg-gray-800/50 transition-colors"
                      >
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary-500/20 rounded-lg flex items-center justify-center">
                              <Package className="w-5 h-5 text-primary-400" />
                            </div>
                            <div>
                              <p className="text-white font-medium">{product.name}</p>
                              {product.description && (
                                <p className="text-sm text-gray-400">{product.description}</p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-gray-300">{product.sku}</td>
                        <td className="py-4 px-4 text-gray-300">{product.category || "-"}</td>
                        <td className="py-4 px-4 text-right text-gray-300">
                          {formatCurrency(stockInfo.avgCost)}
                        </td>
                        <td className="py-4 px-4 text-right">
                          <span className={isLowStock ? "text-red-400 font-semibold" : "text-white"}>
                            {stockInfo.totalOnHand}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <span className={isLowStock ? "text-red-400 font-semibold" : "text-gray-300"}>
                            {stockInfo.totalAvailable}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center justify-end gap-2">
                            <Link href={`/products/${product.id}/edit`}>
                              <button className="p-2 text-gray-400 hover:text-primary-400 hover:bg-gray-700 rounded-lg transition-colors">
                                <Edit className="w-4 h-4" />
                              </button>
                            </Link>
                            <button className="p-2 text-gray-400 hover:text-red-400 hover:bg-gray-700 rounded-lg transition-colors">
                              <Trash2 className="w-4 h-4" />
                            </button>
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
