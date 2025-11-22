"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Link from "next/link";
import { motion } from "framer-motion";
import { Plus, Search, Receipt, List, LayoutGrid, Eye } from "lucide-react";
import { getReceipts } from "@/lib/firebase/services";
import { Receipt as ReceiptType } from "@/types";
import { formatDate } from "@/lib/utils";
import { generateReference } from "@/lib/utils";

export default function ReceiptsPage() {
  const [receipts, setReceipts] = useState<ReceiptType[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<ReceiptType["status"] | "All">("All");
  const [viewMode, setViewMode] = useState<"list" | "kanban">("list");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReceipts();
  }, [statusFilter]);

  const loadReceipts = async () => {
    try {
      const receiptsData = await getReceipts(
        statusFilter === "All" ? undefined : statusFilter
      );
      setReceipts(receiptsData);
    } catch (error) {
      console.error("Error loading receipts:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredReceipts = receipts.filter(
    (receipt) =>
      receipt.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
      receipt.from.toLowerCase().includes(searchTerm.toLowerCase()) ||
      receipt.to.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: ReceiptType["status"]) => {
    switch (status) {
      case "Draft":
        return "bg-gray-600 text-gray-200";
      case "Ready":
        return "bg-green-600 text-white";
      case "Done":
        return "bg-blue-600 text-white";
      default:
        return "bg-gray-600 text-gray-200";
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Receipts</h1>
            <p className="text-gray-400">Manage incoming stock operations</p>
          </div>
          <Link href="/operations/receipts/new">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              NEW
            </Button>
          </Link>
        </div>

        <Card className="p-6">
          <div className="flex items-center gap-4 mb-6 flex-wrap">
            <div className="relative flex-1 min-w-[300px]">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search receipts by reference, contact, or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="All">All Status</option>
              <option value="Draft">Draft</option>
              <option value="Ready">Ready</option>
              <option value="Done">Done</option>
            </select>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setViewMode("list")}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === "list" ? "bg-primary-600 text-white" : "bg-gray-700 text-gray-400 hover:bg-gray-600"
                }`}
              >
                <List className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode("kanban")}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === "kanban" ? "bg-primary-600 text-white" : "bg-gray-700 text-gray-400 hover:bg-gray-600"
                }`}
              >
                <LayoutGrid className="w-5 h-5" />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12 text-gray-400">Loading receipts...</div>
          ) : filteredReceipts.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Receipt className="w-12 h-12 mx-auto mb-4 text-gray-600" />
              <p>No receipts found</p>
            </div>
          ) : viewMode === "list" ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">Reference</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">From</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">To</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">Contact</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">Schedule Date</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">Status</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-300">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReceipts.map((receipt, index) => (
                    <motion.tr
                      key={receipt.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="border-b border-gray-700 hover:bg-gray-800/50 transition-colors"
                    >
                      <td className="py-4 px-4 text-white font-mono">{receipt.reference}</td>
                      <td className="py-4 px-4 text-gray-300">{receipt.from}</td>
                      <td className="py-4 px-4 text-gray-300">{receipt.to}</td>
                      <td className="py-4 px-4 text-gray-300">{receipt.contactId || "-"}</td>
                      <td className="py-4 px-4 text-gray-300">
                        {receipt.scheduleDate ? formatDate(receipt.scheduleDate) : "-"}
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(receipt.status)}`}
                        >
                          {receipt.status}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link href={`/operations/receipts/${receipt.id}`}>
                            <button className="p-2 text-gray-400 hover:text-primary-400 hover:bg-gray-700 rounded-lg transition-colors">
                              <Eye className="w-4 h-4" />
                            </button>
                          </Link>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredReceipts.map((receipt, index) => (
                <motion.div
                  key={receipt.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="p-4 hover:shadow-lg transition-shadow cursor-pointer">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="text-sm font-mono text-primary-400">{receipt.reference}</p>
                        <p className="text-xs text-gray-400 mt-1">
                          {receipt.scheduleDate ? formatDate(receipt.scheduleDate) : "No date"}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(receipt.status)}`}
                      >
                        {receipt.status}
                      </span>
                    </div>
                    <div className="space-y-2 text-sm">
                      <p className="text-gray-300">
                        <span className="text-gray-400">From:</span> {receipt.from}
                      </p>
                      <p className="text-gray-300">
                        <span className="text-gray-400">To:</span> {receipt.to}
                      </p>
                      <p className="text-gray-300">
                        <span className="text-gray-400">Products:</span> {receipt.products.length}
                      </p>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
}
