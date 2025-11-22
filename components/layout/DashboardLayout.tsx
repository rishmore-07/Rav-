"use client";

import { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter();

  // Client-side guard: require demo_auth flag set in localStorage, otherwise redirect to login
  useEffect(() => {
    try {
      const token = localStorage.getItem("demo_auth");
      if (!token) {
        router.push("/auth/login");
      }
    } catch (e) {
      router.push("/auth/login");
    }
  }, [router]);

  return (
    <div className="flex h-screen bg-gray-900">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
