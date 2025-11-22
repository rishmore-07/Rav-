"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Card from "@/components/ui/Card";
import { motion } from "framer-motion";
import { Package, AlertTriangle, Receipt as ReceiptIcon, Truck, TrendingUp, ArrowRight } from "lucide-react";
import { getProducts } from "@/lib/firebase/services";
import { getReceipts } from "@/lib/firebase/services";
import { getDeliveries } from "@/lib/firebase/services";
import { getStock } from "@/lib/firebase/services";
import { Product, Receipt, Delivery, Stock } from "@/types";
import Link from "next/link";

export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    lowStockItems: 0,
    pendingReceipts: 0,
    pendingDeliveries: 0,
    internalTransfers: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [products, receipts, deliveries, stock] = await Promise.all([
          getProducts(),
          getReceipts(),
          getDeliveries(),
          getStock(),
        ]);

        const pendingReceipts = receipts.filter((r: Receipt) => r.status === "Draft" || r.status === "Ready").length;
        const pendingDeliveries = deliveries.filter((d: Delivery) => 
          d.status === "Draft" || d.status === "Waiting" || d.status === "Ready"
        ).length;
        const lowStockItems = stock.filter((s: Stock) => s.availableQuantity < 10).length;

        setStats({
          totalProducts: products.length,
          lowStockItems,
          pendingReceipts,
          pendingDeliveries,
          internalTransfers: 0, // TODO: Implement internal transfers
        });
      } catch (error) {
        console.error("Error loading dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  const kpiCards = [
    {
      title: "Total Products in Stock",
      value: stats.totalProducts,
      icon: Package,
      color: "text-blue-400",
      bgColor: "bg-blue-500/10",
      link: "/products",
    },
    {
      title: "Low Stock / Out of Stock",
      value: stats.lowStockItems,
      icon: AlertTriangle,
      color: "text-red-400",
      bgColor: "bg-red-500/10",
      link: "/products?filter=low-stock",
    },
    {
      title: "Pending Receipts",
      value: stats.pendingReceipts,
      icon: ReceiptIcon,
      color: "text-green-400",
      bgColor: "bg-green-500/10",
      link: "/operations/receipts?status=Ready",
    },
    {
      title: "Pending Deliveries",
      value: stats.pendingDeliveries,
      icon: Truck,
      color: "text-orange-400",
      bgColor: "bg-orange-500/10",
      link: "/operations/deliveries?status=Ready",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
          <p className="text-gray-400">Overview of your inventory operations</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <Card key={i} className="p-6 animate-pulse">
                <div className="h-20 bg-gray-700 rounded"></div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {kpiCards.map((kpi, index) => {
              const Icon = kpi.icon;
              return (
                <motion.div
                  key={kpi.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link href={kpi.link}>
                    <Card className="p-6 hover:shadow-xl hover:shadow-primary-500/10 transition-all cursor-pointer group">
                      <div className="flex items-center justify-between mb-4">
                        <div className={`p-3 rounded-lg ${kpi.bgColor}`}>
                          <Icon className={`w-6 h-6 ${kpi.color}`} />
                        </div>
                        <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-primary-400 transition-colors" />
                      </div>
                      <h3 className="text-gray-400 text-sm mb-1">{kpi.title}</h3>
                      <p className="text-3xl font-bold text-white">{kpi.value}</p>
                    </Card>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Quick Actions */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link href="/operations/receipts/new">
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="p-4 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors cursor-pointer"
              >
                <ReceiptIcon className="w-6 h-6 text-green-400 mb-2" />
                <h3 className="text-white font-medium">New Receipt</h3>
                <p className="text-sm text-gray-400">Record incoming stock</p>
              </motion.div>
            </Link>
            <Link href="/operations/deliveries/new">
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="p-4 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors cursor-pointer"
              >
                <Truck className="w-6 h-6 text-orange-400 mb-2" />
                <h3 className="text-white font-medium">New Delivery</h3>
                <p className="text-sm text-gray-400">Process outgoing stock</p>
              </motion.div>
            </Link>
            <Link href="/products/new">
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="p-4 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors cursor-pointer"
              >
                <Package className="w-6 h-6 text-blue-400 mb-2" />
                <h3 className="text-white font-medium">Add Product</h3>
                <p className="text-sm text-gray-400">Create new product</p>
              </motion.div>
            </Link>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
