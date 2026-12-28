"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardShell from "@/components/layout/DashboardShell";
import { useRequireAuth } from "@/lib/useRequireAuth";
import api from "@/lib/api";

const nav = [
  { href: "/dashboard/seller", label: "Overview" },
  { href: "/dashboard/seller/listings", label: "My Listings" },
  { href: "/dashboard/seller/listings/create", label: "Create Listing" },
  { href: "/dashboard/seller/sales", label: "My Sales" },
  { href: "/dashboard/seller/purchases", label: "My Purchases" },
  { href: "/dashboard/seller/profile", label: "Profile" },
];

export default function SellerDashboard() {
  const { user, loading } = useRequireAuth(["seller"]);
  const isApproved = user?.sellerStatus === "approved";
  const activeNav = isApproved
    ? nav
    : [
        { href: "/dashboard/seller", label: "Status" },
        { href: "/dashboard/user/become-seller", label: "Application Status" },
        { href: "/dashboard/seller/purchases", label: "My Purchases" },
        { href: "/dashboard/seller/profile", label: "Profile" },
      ];
  const [data, setData] = useState<any>(null);
  useEffect(() => { if (user?.sellerStatus === "approved") api.get("/stats/seller").then(r => setData(r.data.data)).catch(() => {}); }, [user]);
  if (loading) return <div className="p-10 text-center"><span className="loading loading-spinner loading-lg text-brand" /></div>;
  if (user?.sellerStatus !== "approved") {
    return (
      <DashboardShell title="Seller Dashboard" nav={activeNav}>
        <div className="card-soft p-8 max-w-2xl">
          <h2 className="text-xl font-semibold">Seller account pending approval</h2>
          <p className="text-neutral/60 mt-2">Your seller account is currently <span className="font-medium capitalize">{user?.sellerStatus || "pending"}</span>. You can browse and buy products, but creating listings is disabled until an admin approves your account.</p>
          <Link href="/dashboard/user/become-seller" className="btn btn-brand btn-sm mt-5">View Application Status</Link>
        </div>
      </DashboardShell>
    );
  }
  const s = data?.summary || {}; const l = data?.listings || {};
  return (
    <DashboardShell title="Seller Dashboard" nav={activeNav}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="card-soft p-5"><p className="text-sm text-neutral/50">Total Listings</p><p className="text-3xl font-bold text-brand mt-1">{Object.values(l).reduce((a: any, b: any) => a + b, 0) as number}</p></div>
        <div className="card-soft p-5"><p className="text-sm text-neutral/50">Total Orders</p><p className="text-3xl font-bold text-brand mt-1">{s.totalOrders || 0}</p></div>
        <div className="card-soft p-5"><p className="text-sm text-neutral/50">Total Revenue</p><p className="text-3xl font-bold text-brand mt-1">৳ {(s.totalRevenue || 0).toLocaleString()}</p></div>
        <div className="card-soft p-5"><p className="text-sm text-neutral/50">Pending Shipments</p><p className="text-3xl font-bold text-brand mt-1">{s.pendingShipments || 0}</p></div>
      </div>
      <div className="card-soft p-5">
        <div className="flex justify-between items-center mb-4"><h2 className="font-semibold">Recent Orders</h2><Link href="/dashboard/seller/sales" className="text-sm text-brand">View all</Link></div>
        <div className="overflow-x-auto">
          <table className="table table-sm">
            <thead><tr><th>Listing</th><th>Buyer</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>
              {(data?.recentOrders || []).length === 0 && <tr><td colSpan={4} className="text-neutral/50">No orders yet.</td></tr>}
              {(data?.recentOrders || []).map((o: any) => (
                <tr key={o._id}><td>{o.listingId?.title}</td><td>{o.buyerId?.name}</td><td>৳ {o.amount}</td><td className="capitalize">{o.status}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
