"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { createWarehouse } from "@/lib/firebase/services";
import { motion } from "framer-motion";
import { ArrowLeft, Warehouse } from "lucide-react";
import Link from "next/link";

export default function NewWarehousePage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    shortCode: "",
    address: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (!formData.name || !formData.shortCode) {
        throw new Error("Name and Short Code are required");
      }

      await createWarehouse(formData);
      router.push("/warehouses");
    } catch (err: any) {
      setError(err.message || "Failed to create warehouse");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/warehouses">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">New Warehouse</h1>
            <p className="text-gray-400">Create a new warehouse</p>
          </div>
        </div>

        <Card className="p-6 max-w-2xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Enter warehouse name"
              required
            />

            <Input
              label="Short Code"
              value={formData.shortCode}
              onChange={(e) => setFormData({ ...formData, shortCode: e.target.value.toUpperCase() })}
              placeholder="Enter short code (e.g., WH, WH1)"
              required
              maxLength={10}
            />

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                Address
              </label>
              <textarea
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Enter warehouse address"
                rows={3}
                className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
              />
            </div>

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
                <Warehouse className="w-4 h-4 mr-2" />
                Create Warehouse
              </Button>
              <Link href="/warehouses">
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
