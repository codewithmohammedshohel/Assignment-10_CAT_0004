"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardShell from "@/components/layout/DashboardShell";
import { useRequireAuth } from "@/lib/useRequireAuth";
import api from "@/lib/api";

const nav = [
  { href: "/dashboard/user", label: "Overview" },
  { href: "/dashboard/user/orders", label: "My Orders" },
  { href: "/dashboard/user/wishlist", label: "Wishlist" },
  { href: "/dashboard/user/reviews", label: "My Reviews" },
  { href: "/dashboard/user/become-seller", label: "Become a Seller" },
  { href: "/dashboard/user/profile", label: "Profile" },
];

export default function UserDashboard() {
  const { loading } = useRequireAuth(["user"]);
  const [data, setData] = useState<any>(null);
  useEffect(() => { api.get("/stats/user").then(r => setData(r.data.data)).catch(() => {}); }, []);
  if (loading) return <div className="p-10 text-center"><span className="loading loading-spinner loading-lg text-brand" /></div>;
  const s = data?.summary || {};
  return (
    <DashboardShell title="Buyer Dashboard" nav={nav}>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="card-soft p-5"><p className="text-sm text-neutral/50">Total Orders</p><p className="text-3xl font-bold text-brand mt-1">{s.totalOrders || 0}</p></div>
        <div className="card-soft p-5"><p className="text-sm text-neutral/50">Total Spent</p><p className="text-3xl font-bold text-brand mt-1">৳ {(s.totalSpent || 0).toLocaleString()}</p></div>
        <div className="card-soft p-5"><p className="text-sm text-neutral/50">Wishlist Items</p><p className="text-3xl font-bold text-brand mt-1">{data?.wishlistCount || 0}</p></div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card-soft p-5">
          <div className="flex justify-between items-center mb-4"><h2 className="font-semibold">Recent Orders</h2><Link href="/dashboard/user/orders" className="text-sm text-brand">View all</Link></div>
          <div className="space-y-3">
            {(data?.recentOrders || []).length === 0 && <p className="text-sm text-neutral/50">No orders yet.</p>}
            {(data?.recentOrders || []).map((o: any) => (
              <div key={o._id} className="flex items-center justify-between border-b border-base-200 pb-2 text-sm">
                <div><p className="font-medium">{o.listingId?.title || "Listing"}</p><p className="text-neutral/50">৳ {o.amount}</p></div>
                <span className="badge badge-sm capitalize">{o.status}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card-soft p-5">
          <div className="flex justify-between items-center mb-4"><h2 className="font-semibold">Recent Reviews</h2><Link href="/dashboard/user/reviews" className="text-sm text-brand">View all</Link></div>
          <div className="space-y-3">
            {(data?.recentReviews || []).length === 0 && <p className="text-sm text-neutral/50">No reviews yet.</p>}
            {(data?.recentReviews || []).map((r: any) => (
              <div key={r._id} className="border-b border-base-200 pb-2 text-sm">
                <p className="font-medium">{r.listingId?.title || "Listing"} <span className="text-amber-500">★ {r.rating}</span></p>
                <p className="text-neutral/60 line-clamp-1">{r.comment}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
