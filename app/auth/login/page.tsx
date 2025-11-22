"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [loginId, setLoginId] = useState("demo");
  const [password, setPassword] = useState("password");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Demo credentials: demo / password
    if ((loginId === "demo" || loginId === "demo@local" || loginId === "demo@demo.com") && password === "password") {
      // store a simple flag so client components can read it if needed
      try {
        localStorage.setItem("demo_auth", "1");
      } catch (e) {
        // ignore
      }
      router.push("/dashboard");
      return;
    }
    setError("Invalid demo credentials. Try loginId: demo, password: password");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900">
      <form onSubmit={onSubmit} className="w-full max-w-md bg-gray-800 rounded-lg p-6">
        <h2 className="text-2xl text-white mb-4">Demo Login</h2>
        <label className="block text-sm text-gray-300">Login ID or Email</label>
        <input value={loginId} onChange={(e) => setLoginId(e.target.value)} className="w-full p-2 mt-1 mb-3 rounded bg-gray-700 text-white" />
        <label className="block text-sm text-gray-300">Password</label>
        <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" className="w-full p-2 mt-1 mb-3 rounded bg-gray-700 text-white" />
        {error && <p className="text-red-400 text-sm mb-2">{error}</p>}
        <button className="w-full bg-primary-600 text-white py-2 rounded">Sign in (demo)</button>
      </form>
    </div>
  );
}
