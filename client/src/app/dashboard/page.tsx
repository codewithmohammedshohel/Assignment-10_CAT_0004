"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";

export default function DashboardRedirect() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) return router.replace("/login");
    if (user.role === "admin") router.replace("/dashboard/admin");
    else if (user.role === "seller") router.replace("/dashboard/seller");
    else router.replace("/dashboard/user");
  }, [user, loading, router]);

  return <div className="min-h-[60vh] flex items-center justify-center"><span className="loading loading-spinner loading-lg text-brand" /></div>;
}
