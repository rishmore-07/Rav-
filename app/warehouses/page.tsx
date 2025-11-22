"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Link from "next/link";
import { motion } from "framer-motion";
import { Plus, Warehouse, Edit, Trash2, MapPin } from "lucide-react";
import { getWarehouses, getLocations } from "@/lib/firebase/services";
import { Warehouse as WarehouseType, Location } from "@/types";

export default function WarehousesPage() {
  const [warehouses, setWarehouses] = useState<WarehouseType[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [warehousesData, locationsData] = await Promise.all([
        getWarehouses(),
        getLocations(),
      ]);
      setWarehouses(warehousesData);
      setLocations(locationsData);
    } catch (error) {
      console.error("Error loading warehouses:", error);
    } finally {
      setLoading(false);
    }
  };

  const getLocationCount = (warehouseId: string) => {
    return locations.filter((loc) => loc.warehouseId === warehouseId).length;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Warehouses</h1>
            <p className="text-gray-400">Manage warehouse details and locations</p>
          </div>
          <Link href="/warehouses/new">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              New Warehouse
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-400">Loading warehouses...</div>
        ) : warehouses.length === 0 ? (
          <Card className="p-12 text-center">
            <Warehouse className="w-16 h-16 mx-auto mb-4 text-gray-600" />
            <p className="text-gray-400 mb-6">No warehouses found</p>
            <Link href="/warehouses/new">
              <Button>Create Your First Warehouse</Button>
            </Link>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {warehouses.map((warehouse, index) => (
              <motion.div
                key={warehouse.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="p-6 hover:shadow-xl hover:shadow-primary-500/10 transition-all">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-primary-500/20 rounded-lg flex items-center justify-center">
                        <Warehouse className="w-6 h-6 text-primary-400" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-white">{warehouse.name}</h3>
                        <p className="text-sm text-gray-400 font-mono">{warehouse.shortCode}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-start gap-2 text-sm text-gray-300">
                      <MapPin className="w-4 h-4 mt-0.5 text-gray-400" />
                      <p className="flex-1">{warehouse.address || "No address"}</p>
                    </div>
                    <p className="text-sm text-gray-400">
                      <span className="font-medium">{getLocationCount(warehouse.id)}</span> locations
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-4 border-t border-gray-700">
                    <Link href={`/warehouses/${warehouse.id}/locations`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full">
                        View Locations
                      </Button>
                    </Link>
                    <Link href={`/warehouses/${warehouse.id}/edit`}>
                      <button className="p-2 text-gray-400 hover:text-primary-400 hover:bg-gray-700 rounded-lg transition-colors">
                        <Edit className="w-4 h-4" />
                      </button>
                    </Link>
                    <button className="p-2 text-gray-400 hover:text-red-400 hover:bg-gray-700 rounded-lg transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        <Card className="p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Locations</h2>
          <p className="text-sm text-gray-400 mb-4">
            This page contains the warehouse details & location. Locations are specific areas within warehouses (e.g., rooms, racks, shelves).
          </p>
          <Link href="/warehouses/locations/new">
            <Button variant="outline">
              <Plus className="w-4 h-4 mr-2" />
              Add New Location
            </Button>
          </Link>
        </Card>
      </div>
    </DashboardLayout>
  );
}
