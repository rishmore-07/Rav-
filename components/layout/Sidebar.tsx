"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Package,
  Receipt,
  Truck,
  Move,
  History,
  Warehouse,
  Settings,
  User,
  LogOut,
  SlidersHorizontal,
} from "lucide-react";
import { motion } from "framer-motion";
import { logout } from "@/lib/firebase/auth";
import { useRouter } from "next/navigation";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/products", label: "Products", icon: Package },
  { href: "/stock", label: "Stock", icon: Package },
  { href: "/operations/receipts", label: "Receipts", icon: Receipt },
  { href: "/operations/deliveries", label: "Deliveries", icon: Truck },
  { href: "/operations/transfers", label: "Internal Transfers", icon: Move },
  { href: "/operations/adjustments", label: "Adjustments", icon: SlidersHorizontal },
  { href: "/move-history", label: "Move History", icon: History },
  { href: "/warehouses", label: "Warehouses", icon: Warehouse },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await logout();
      // After logout, keep user on the dashboard (login route removed)
      router.push("/dashboard");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <div className="w-64 bg-gray-800 border-r border-gray-700 h-screen flex flex-col">
      <div className="p-6 border-b border-gray-700">
        <h1 className="text-2xl font-bold text-white">StockMaster</h1>
        <p className="text-sm text-gray-400 mt-1">Inventory Management</p>
      </div>

      <nav className="flex-1 overflow-y-auto p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");

          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileHover={{ x: 4 }}
                className={cn(
                  "flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors",
                  isActive
                    ? "bg-primary-600 text-white"
                    : "text-gray-300 hover:bg-gray-700 hover:text-white"
                )}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </motion.div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-700 space-y-1">
        <Link href="/profile">
          <motion.div
            whileHover={{ x: 4 }}
            className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
          >
            <User className="w-5 h-5" />
            <span className="font-medium">My Profile</span>
          </motion.div>
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-gray-300 hover:bg-red-600 hover:text-white transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
}
