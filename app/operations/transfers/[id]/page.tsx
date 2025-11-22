"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { getInternalTransfers, updateInternalTransferStatus, getProducts } from "@/lib/firebase/services";
import { InternalTransfer, Product } from "@/types";
import { motion } from "framer-motion";
import { ArrowLeft, Check, X } from "lucide-react";
import Link from "next/link";
import { formatDate } from "@/lib/utils";

export default function TransferDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [transfer, setTransfer] = useState<InternalTransfer | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    loadTransfer();
  }, [params.id]);

  const loadTransfer = async () => {
    try {
      const [transfersData, productsData] = await Promise.all([
        getInternalTransfers(),
        getProducts(),
      ]);
      const foundTransfer = transfersData.find((t) => t.id === params.id);
      setTransfer(foundTransfer || null);
      setProducts(productsData);
    } catch (error) {
      console.error("Error loading transfer:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleValidate = async () => {
    if (!transfer) return;

    setIsUpdating(true);
    try {
      if (transfer.status === "Draft") {
        await updateInternalTransferStatus(transfer.id, "Ready");
        setTransfer({ ...transfer, status: "Ready" });
      } else if (transfer.status === "Ready") {
        await updateInternalTransferStatus(transfer.id, "Done");
        setTransfer({ ...transfer, status: "Done" });
        alert("Transfer completed! Stock has been moved between locations.");
      }
    } catch (error: any) {
      alert(error.message || "Failed to update transfer status");
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="text-center py-12 text-gray-400">Loading transfer...</div>
      </DashboardLayout>
    );
  }

  if (!transfer) {
    return (
      <DashboardLayout>
        <div className="text-center py-12 text-gray-400">Transfer not found</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/operations/transfers">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Internal Transfer</h1>
              <p className="text-gray-400 font-mono">{transfer.reference}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {transfer.status === "Draft" && (
              <Button onClick={handleValidate} isLoading={isUpdating}>
                <Check className="w-4 h-4 mr-2" />
                Validate (Draft → Ready)
              </Button>
            )}
            {transfer.status === "Ready" && (
              <Button onClick={handleValidate} isLoading={isUpdating}>
                <Check className="w-4 h-4 mr-2" />
                Validate (Ready → Done)
              </Button>
            )}
            <Link href="/operations/transfers">
              <Button variant="outline">
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </Link>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 text-sm text-gray-400 mb-4">
          <span className={transfer.status === "Draft" ? "text-primary-400 font-semibold" : ""}>
            Draft
          </span>
          <span>→</span>
          <span className={transfer.status === "Ready" ? "text-primary-400 font-semibold" : ""}>
            Ready
          </span>
          <span>→</span>
          <span className={transfer.status === "Done" ? "text-primary-400 font-semibold" : ""}>
            Done
          </span>
        </div>

        <Card className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">From Location</label>
              <p className="text-white text-lg">{transfer.fromLocation}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">To Location</label>
              <p className="text-white text-lg">{transfer.toLocation}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Schedule Date</label>
              <p className="text-white text-lg">
                {transfer.scheduleDate ? formatDate(transfer.scheduleDate) : "-"}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Status</label>
              <p className="text-white text-lg">{transfer.status}</p>
            </div>
          </div>

          <div className="mt-6">
            <h3 className="text-lg font-semibold text-white mb-4">Products</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">Product</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-300">Quantity</th>
                  </tr>
                </thead>
                <tbody>
                  {transfer.products.map((tp, index) => {
                    const product = products.find((p) => p.id === tp.productId);
                    return (
                      <tr key={index} className="border-b border-gray-700 hover:bg-gray-800/50">
                        <td className="py-4 px-4">
                          <p className="text-white font-medium">
                            [{product?.sku || "N/A"}] {product?.name || "Unknown Product"}
                          </p>
                        </td>
                        <td className="py-4 px-4 text-right text-gray-300">{tp.quantity}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}