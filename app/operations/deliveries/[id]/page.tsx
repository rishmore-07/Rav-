"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { getDeliveries, updateDeliveryStatus, getProducts } from "@/lib/firebase/services";
import { Delivery, Product } from "@/types";
import { motion } from "framer-motion";
import { ArrowLeft, Check, X, Printer, AlertCircle } from "lucide-react";
import Link from "next/link";
import { formatDate } from "@/lib/utils";

export default function DeliveryDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [delivery, setDelivery] = useState<Delivery | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    loadDelivery();
  }, [params.id]);

  const loadDelivery = async () => {
    try {
      const [deliveriesData, productsData] = await Promise.all([
        getDeliveries(),
        getProducts(),
      ]);
      const foundDelivery = deliveriesData.find((d) => d.id === params.id);
      setDelivery(foundDelivery || null);
      setProducts(productsData);
    } catch (error) {
      console.error("Error loading delivery:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleValidate = async () => {
    if (!delivery) return;

    setIsUpdating(true);
    try {
      if (delivery.status === "Draft") {
        await updateDeliveryStatus(delivery.id, "Waiting");
        setDelivery({ ...delivery, status: "Waiting" });
      } else if (delivery.status === "Waiting") {
        await updateDeliveryStatus(delivery.id, "Ready");
        setDelivery({ ...delivery, status: "Ready" });
      } else if (delivery.status === "Ready") {
        await updateDeliveryStatus(delivery.id, "Done");
        setDelivery({ ...delivery, status: "Done" });
      }
    } catch (error: any) {
      alert(error.message || "Failed to update delivery status");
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
        <div className="text-center py-12 text-gray-400">Loading delivery...</div>
      </DashboardLayout>
    );
  }

  if (!delivery) {
    return (
      <DashboardLayout>
        <div className="text-center py-12 text-gray-400">Delivery not found</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/operations/deliveries">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Delivery</h1>
              <p className="text-gray-400 font-mono">{delivery.reference}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {delivery.status === "Draft" && (
              <Button onClick={handleValidate} isLoading={isUpdating}>
                <Check className="w-4 h-4 mr-2" />
                Validate (Draft → Waiting)
              </Button>
            )}
            {delivery.status === "Waiting" && (
              <Button onClick={handleValidate} isLoading={isUpdating}>
                <Check className="w-4 h-4 mr-2" />
                Validate (Waiting → Ready)
              </Button>
            )}
            {delivery.status === "Ready" && (
              <Button onClick={handleValidate} isLoading={isUpdating}>
                <Check className="w-4 h-4 mr-2" />
                Validate (Ready → Done)
              </Button>
            )}
            {delivery.status === "Done" && (
              <Button onClick={handlePrint} variant="outline">
                <Printer className="w-4 h-4 mr-2" />
                Print
              </Button>
            )}
            <Link href="/operations/deliveries">
              <Button variant="outline">
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </Link>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 text-sm text-gray-400 mb-4">
          <span className={delivery.status === "Draft" ? "text-primary-400 font-semibold" : ""}>
            Draft
          </span>
          <span>→</span>
          <span className={delivery.status === "Waiting" ? "text-primary-400 font-semibold" : ""}>
            Waiting
          </span>
          <span>→</span>
          <span className={delivery.status === "Ready" ? "text-primary-400 font-semibold" : ""}>
            Ready
          </span>
          <span>→</span>
          <span className={delivery.status === "Done" ? "text-primary-400 font-semibold" : ""}>
            Done
          </span>
        </div>

        <Card className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">From Location</label>
              <p className="text-white text-lg">{delivery.from}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">To</label>
              <p className="text-white text-lg">{delivery.to}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Delivery Address</label>
              <p className="text-white text-lg">{delivery.deliveryAddress || "-"}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Schedule Date</label>
              <p className="text-white text-lg">
                {delivery.scheduleDate ? formatDate(delivery.scheduleDate) : "-"}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Operation Type</label>
              <p className="text-white text-lg">{delivery.operationType || "-"}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Status</label>
              <p className="text-white text-lg">{delivery.status}</p>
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
                    {delivery.status === "Ready" && (
                      <th className="text-right py-3 px-4 text-sm font-semibold text-gray-300">
                        Delivered Quantity
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {delivery.products.map((dp, index) => {
                    const product = products.find((p) => p.id === dp.productId);
                    return (
                      <tr key={index} className="border-b border-gray-700 hover:bg-gray-800/50">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <p className="text-white font-medium">
                              [{product?.sku || "N/A"}] {product?.name || "Unknown Product"}
                            </p>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-right text-gray-300">{dp.quantity}</td>
                        {delivery.status === "Ready" && (
                          <td className="py-4 px-4 text-right text-gray-300">
                            {dp.deliveredQuantity || dp.quantity}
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
