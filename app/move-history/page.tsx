"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Card from "@/components/ui/Card";
import { motion } from "framer-motion";
import { Search, History, List, LayoutGrid, ArrowDown, ArrowUp, Move } from "lucide-react";
import { getMoveHistory } from "@/lib/firebase/services";
import { MoveHistory as MoveHistoryType } from "@/types";
import { formatDate } from "@/lib/utils";

export default function MoveHistoryPage() {
  const [moves, setMoves] = useState<MoveHistoryType[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "kanban">("list");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMoveHistory();
  }, []);

  const loadMoveHistory = async () => {
    try {
      const movesData = await getMoveHistory();
      setMoves(movesData);
    } catch (error) {
      console.error("Error loading move history:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredMoves = moves.filter(
    (move) =>
      move.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
      move.contact?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      move.productName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getMoveTypeIcon = (type: MoveHistoryType["type"]) => {
    switch (type) {
      case "IN":
        return <ArrowDown className="w-4 h-4 text-green-400" />;
      case "OUT":
        return <ArrowUp className="w-4 h-4 text-red-400" />;
      case "TRANSFER":
        return <Move className="w-4 h-4 text-blue-400" />;
      default:
        return <Move className="w-4 h-4 text-gray-400" />;
    }
  };

  const getMoveTypeColor = (type: MoveHistoryType["type"]) => {
    switch (type) {
      case "IN":
        return "text-green-400 bg-green-500/10 border-green-500/50";
      case "OUT":
        return "text-red-400 bg-red-500/10 border-red-500/50";
      case "TRANSFER":
        return "text-blue-400 bg-blue-500/10 border-blue-500/50";
      default:
        return "text-gray-400 bg-gray-500/10 border-gray-500/50";
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Move History</h1>
          <p className="text-gray-400">View all inventory movements and transactions</p>
        </div>

        <Card className="p-6">
          <div className="flex items-center gap-4 mb-6 flex-wrap">
            <div className="relative flex-1 min-w-[300px]">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by reference, contact, or product..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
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
            <div className="text-center py-12 text-gray-400">Loading move history...</div>
          ) : filteredMoves.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <History className="w-12 h-12 mx-auto mb-4 text-gray-600" />
              <p>No move history found</p>
            </div>
          ) : viewMode === "list" ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">Date</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">Reference</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">Type</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">Contact</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">Product</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">From</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">To</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-300">Quantity</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMoves.map((move, index) => (
                    <motion.tr
                      key={move.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.02 }}
                      className={`border-b border-gray-700 hover:bg-gray-800/50 transition-colors ${
                        move.type === "IN" ? "bg-green-500/5" : move.type === "OUT" ? "bg-red-500/5" : ""
                      }`}
                    >
                      <td className="py-4 px-4 text-gray-300">{formatDate(move.date)}</td>
                      <td className="py-4 px-4 text-white font-mono">{move.reference}</td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          {getMoveTypeIcon(move.type)}
                          <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getMoveTypeColor(move.type)}`}>
                            {move.type}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-300">{move.contact || "-"}</td>
                      <td className="py-4 px-4 text-white">{move.productName}</td>
                      <td className="py-4 px-4 text-gray-300">{move.from}</td>
                      <td className="py-4 px-4 text-gray-300">{move.to}</td>
                      <td className="py-4 px-4 text-right text-white font-medium">{move.quantity}</td>
                      <td className="py-4 px-4">
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-600 text-white">
                          {move.status}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredMoves.map((move, index) => (
                <motion.div
                  key={move.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className={`p-4 border-l-4 ${
                    move.type === "IN" ? "border-green-500" : move.type === "OUT" ? "border-red-500" : "border-blue-500"
                  }`}>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        {getMoveTypeIcon(move.type)}
                        <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getMoveTypeColor(move.type)}`}>
                          {move.type}
                        </span>
                      </div>
                      <span className="text-xs text-gray-400">{formatDate(move.date)}</span>
                    </div>
                    <p className="text-sm font-mono text-primary-400 mb-2">{move.reference}</p>
                    <div className="space-y-2 text-sm">
                      <p className="text-gray-300">
                        <span className="text-gray-400">Product:</span> {move.productName}
                      </p>
                      <p className="text-gray-300">
                        <span className="text-gray-400">From:</span> {move.from}
                      </p>
                      <p className="text-gray-300">
                        <span className="text-gray-400">To:</span> {move.to}
                      </p>
                      <p className="text-white font-medium">
                        <span className="text-gray-400">Quantity:</span> {move.quantity}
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
