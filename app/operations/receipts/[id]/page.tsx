"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { getReceipts, updateReceiptStatus, getProducts } from "@/lib/firebase/services";
import { Receipt, Product } from "@/types";
import { motion } from "framer-motion";
import { ArrowLeft, Check, X, Printer } from "lucide-react";
import Link from "next/link";
import { formatDate } from "@/lib/utils";

export default function ReceiptDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    loadReceipt();
  }, [params.id]);

  const loadReceipt = async () => {
    try {
      const [receiptsData, productsData] = await Promise.all([
        getReceipts(),
        getProducts(),
      ]);
      const foundReceipt = receiptsData.find((r) => r.id === params.id);
      setReceipt(foundReceipt || null);
      setProducts(productsData);
    } catch (error) {
      console.error("Error loading receipt:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleValidate = async () => {
    if (!receipt) return;

    setIsUpdating(true);
    try {
      if (receipt.status === "Draft") {
        await updateReceiptStatus(receipt.id, "Ready");
        setReceipt({ ...receipt, status: "Ready" });
      } else if (receipt.status === "Ready") {
        await updateReceiptStatus(receipt.id, "Done");
        setReceipt({ ...receipt, status: "Done" });
      }
    } catch (error: any) {
      alert(error.message || "Failed to update receipt status");
    } finally {
      setIsUpdating(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="text-center py-12 text-gray-400">Loading receipt...</div>
      </DashboardLayout>
    );
  }

  if (!receipt) {
    return (
      <DashboardLayout>
        <div className="text-center py-12 text-gray-400">Receipt not found</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/operations/receipts">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Receipt</h1>
              <p className="text-gray-400 font-mono">{receipt.reference}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {receipt.status === "Draft" && (
              <Button onClick={handleValidate} isLoading={isUpdating}>
                <Check className="w-4 h-4 mr-2" />
                Validate (Draft → Ready)
              </Button>
            )}
            {receipt.status === "Ready" && (
              <Button onClick={handleValidate} isLoading={isUpdating}>
                <Check className="w-4 h-4 mr-2" />
                Validate (Ready → Done)
              </Button>
            )}
            {receipt.status === "Done" && (
              <Button onClick={handlePrint} variant="outline">
                <Printer className="w-4 h-4 mr-2" />
                Print
              </Button>
            )}
            <Link href="/operations/receipts">
              <Button variant="outline">
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </Link>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 text-sm text-gray-400 mb-4">
          <span className={receipt.status === "Draft" ? "text-primary-400 font-semibold" : ""}>
            Draft
          </span>
          <span>→</span>
          <span className={receipt.status === "Ready" ? "text-primary-400 font-semibold" : ""}>
            Ready
          </span>
          <span>→</span>
          <span className={receipt.status === "Done" ? "text-primary-400 font-semibold" : ""}>
            Done
          </span>
        </div>

        <Card className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Receive From</label>
              <p className="text-white text-lg">{receipt.from}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Schedule Date</label>
              <p className="text-white text-lg">
                {receipt.scheduleDate ? formatDate(receipt.scheduleDate) : "-"}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">To Location</label>
              <p className="text-white text-lg">{receipt.to}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Status</label>
              <p className="text-white text-lg">{receipt.status}</p>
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
                    {receipt.status === "Ready" && (
                      <th className="text-right py-3 px-4 text-sm font-semibold text-gray-300">
                        Received Quantity
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {receipt.products.map((rp, index) => {
                    const product = products.find((p) => p.id === rp.productId);
                    return (
                      <tr key={index} className="border-b border-gray-700 hover:bg-gray-800/50">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <p className="text-white font-medium">
                              [{product?.sku || "N/A"}] {product?.name || "Unknown Product"}
                            </p>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-right text-gray-300">{rp.quantity}</td>
                        {receipt.status === "Ready" && (
                          <td className="py-4 px-4 text-right text-gray-300">
                            {rp.receivedQuantity || rp.quantity}
                          </td>
                        )}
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
