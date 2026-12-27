"use client";
import { useEffect, useState } from "react";
import DashboardShell from "@/components/layout/DashboardShell";
import { useRequireAuth } from "@/lib/useRequireAuth";
import api from "@/lib/api";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

const nav = [
  { href: "/dashboard/admin", label: "Overview" },
  { href: "/dashboard/admin/users", label: "Users" },
  { href: "/dashboard/admin/sellers", label: "Sellers" },
  { href: "/dashboard/admin/listings", label: "Listings" },
  { href: "/dashboard/admin/categories", label: "Categories" },
  { href: "/dashboard/admin/orders", label: "Orders" },
  { href: "/dashboard/admin/transactions", label: "Transactions" },
  { href: "/dashboard/admin/reviews", label: "Reviews" },
];

export default function AdminDashboard() {
  useRequireAuth(["admin"]);
  const [data, setData] = useState<any>(null);
  useEffect(() => { api.get("/stats/admin").then(r => setData(r.data.data)).catch(() => {}); }, []);
  const totals = data?.totals || {};
  const listings = data?.listings || {};
  const users = data?.users || {};
  const sellers = data?.sellers || {};
  const chartData = (data?.monthlyOrders || []).map((m: any) => ({ name: `${m.month}/${String(m.year).slice(-2)}`, orders: m.orders, revenue: m.revenue }));

  return (
    <DashboardShell title="Admin Dashboard" nav={nav}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="card-soft p-5"><p className="text-sm text-neutral/50">Total Users</p><p className="text-3xl font-bold text-brand mt-1">{(users.user || 0) + (users.seller || 0) + (users.admin || 0)}</p></div>
        <div className="card-soft p-5"><p className="text-sm text-neutral/50">Sellers (Pending/Approved)</p><p className="text-3xl font-bold text-brand mt-1">{(sellers.pending || 0)}/{(sellers.approved || 0)}</p></div>
        <div className="card-soft p-5"><p className="text-sm text-neutral/50">Total Orders</p><p className="text-3xl font-bold text-brand mt-1">{totals.totalOrders || 0}</p></div>
        <div className="card-soft p-5"><p className="text-sm text-neutral/50">Total Revenue</p><p className="text-3xl font-bold text-brand mt-1">৳ {(totals.totalRevenue || 0).toLocaleString()}</p></div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="card-soft p-5">
          <h2 className="font-semibold mb-4">Monthly Orders & Revenue</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" fontSize={12} /><YAxis fontSize={12} /><Tooltip />
                <Bar dataKey="orders" fill="#0F766E" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card-soft p-5">
          <h2 className="font-semibold mb-4">Platform Snapshot</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between border-b border-base-200 pb-2"><span>Active Listings</span><span className="font-semibold">{listings.active || 0}</span></div>
            <div className="flex justify-between border-b border-base-200 pb-2"><span>Pending Listings</span><span className="font-semibold">{listings.pending || 0}</span></div>
            <div className="flex justify-between border-b border-base-200 pb-2"><span>Sold Listings</span><span className="font-semibold">{listings.sold || 0}</span></div>
            <div className="flex justify-between border-b border-base-200 pb-2"><span>Pending Seller Applications</span><span className="font-semibold">{data?.sellerApplications?.pending || 0}</span></div>
            <div className="flex justify-between"><span>Rejected Seller Applications</span><span className="font-semibold">{data?.sellerApplications?.rejected || 0}</span></div>
          </div>
        </div>
      </div>

      <div className="card-soft p-5">
        <h2 className="font-semibold mb-4">Popular Categories</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {(data?.popularCategories || []).map((c: any) => (
            <div key={c.categoryId} className="bg-base-200 rounded-xl p-4 flex justify-between"><span>{c.name || "Category"}</span><span className="font-semibold text-brand">{c.count}</span></div>
          ))}
          {(!data?.popularCategories || data.popularCategories.length === 0) && <p className="text-sm text-neutral/50">No category data yet.</p>}
        </div>
      </div>
    </DashboardShell>
  );
}
