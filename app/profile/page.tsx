"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { getCurrentUser, getUserData } from "@/lib/firebase/auth";
import { User } from "@/types";
import { User as UserIcon } from "lucide-react";

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const currentUser = getCurrentUser();
      if (currentUser) {
        const userData = await getUserData(currentUser.uid);
        setUser(userData);
      }
    } catch (error) {
      console.error("Error loading user:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="text-center py-12 text-gray-400">Loading profile...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">My Profile</h1>
          <p className="text-gray-400">View and manage your profile information</p>
        </div>

        <Card className="p-6 max-w-2xl">
          <div className="flex items-center gap-6 mb-6">
            <div className="w-20 h-20 bg-primary-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
              {user?.displayName?.charAt(0).toUpperCase() || "U"}
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-white">{user?.displayName || "User"}</h2>
              <p className="text-gray-400">{user?.email}</p>
              <p className="text-sm text-gray-500 mt-1 capitalize">{user?.role || "Staff"}</p>
            </div>
          </div>

          <div className="space-y-4 pt-6 border-t border-gray-700">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5">Display Name</label>
              <Input value={user?.displayName || ""} readOnly />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5">Email</label>
              <Input type="email" value={user?.email || ""} readOnly />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5">Role</label>
              <Input value={user?.role || "Staff"} readOnly className="capitalize" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5">Member Since</label>
              <Input value={user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : ""} readOnly />
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
