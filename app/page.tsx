"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    try {
      const token = localStorage.getItem("demo_auth");
      if (token) router.push("/dashboard");
      else router.push("/auth/login");
    } catch (e) {
      router.push("/auth/login");
    }
  }, [router]);

  return null;
}
