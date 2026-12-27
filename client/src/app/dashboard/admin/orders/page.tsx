"use client";
import { useEffect, useState } from "react";
import DashboardShell from "@/components/layout/DashboardShell";
import { useRequireAuth } from "@/lib/useRequireAuth";
import api from "@/lib/api";

const nav = [
  { href: "/dashboard/admin", label: "Overview" },{ href: "/dashboard/admin/users", label: "Users" },{ href: "/dashboard/admin/sellers", label: "Sellers" },
  { href: "/dashboard/admin/listings", label: "Listings" },{ href: "/dashboard/admin/categories", label: "Categories" },{ href: "/dashboard/admin/orders", label: "Orders" },
  { href: "/dashboard/admin/transactions", label: "Transactions" },{ href: "/dashboard/admin/reviews", label: "Reviews" },
];

export default function AdminOrdersPage() {
  useRequireAuth(["admin"]);
  const [orders, setOrders] = useState<any[]>([]);
  useEffect(() => { api.get("/orders/admin/all").then(r => setOrders(r.data.data || [])).catch(() => {}); }, []);
  return (
    <DashboardShell title="Manage Orders" nav={nav}>
      <div className="card-soft overflow-x-auto">
        <table className="table table-sm">
          <thead><tr><th>Order</th><th>Listing</th><th>Buyer</th><th>Seller</th><th>Amount</th><th>Payment</th><th>Status</th></tr></thead>
          <tbody>
            {orders.map(o => (<tr key={o._id}><td className="font-mono text-xs">{o._id.slice(-8)}</td><td>{o.listingId?.title}</td><td>{o.buyerId?.name}</td><td>{o.sellerId?.name}</td><td>৳ {o.amount}</td><td className="capitalize">{o.paymentStatus}</td><td className="capitalize">{o.status}</td></tr>))}
            {orders.length === 0 && <tr><td colSpan={7} className="text-center text-neutral/50 py-8">No orders found.</td></tr>}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
