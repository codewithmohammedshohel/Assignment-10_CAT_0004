"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell from "@/components/layout/DashboardShell";
import { useRequireAuth } from "@/lib/useRequireAuth";
import api, { getErrorMessage } from "@/lib/api";

const nav = [
  { href: "/dashboard/seller", label: "Overview" },
  { href: "/dashboard/seller/listings", label: "My Listings" },
  { href: "/dashboard/seller/listings/create", label: "Create Listing" },
  { href: "/dashboard/seller/sales", label: "My Sales" },
  { href: "/dashboard/seller/purchases", label: "My Purchases" },
  { href: "/dashboard/seller/profile", label: "Profile" },
];

export default function SellerSalesPage() {
  useRequireAuth(["seller"]);
  const [orders, setOrders] = useState<any[]>([]);
  const load = async () => { try { const res = await api.get("/orders/mine?type=sales"); setOrders(res.data.data || []); } catch {} };
  useEffect(() => { load(); }, []);
  const markShipped = async (id: string) => {
    try { await api.patch(`/orders/${id}/status`, { status: "shipped" }); toast.success("Order marked as shipped"); load(); } catch (err) { toast.error(getErrorMessage(err)); }
  };
  return (
    <DashboardShell title="My Sales" nav={nav}>
      <div className="card-soft overflow-x-auto">
        <table className="table">
          <thead><tr><th>Order</th><th>Listing</th><th>Buyer</th><th>Amount</th><th>Payment</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {orders.length === 0 && <tr><td colSpan={7} className="text-center text-neutral/50 py-8">No sales yet.</td></tr>}
            {orders.map((o) => (
              <tr key={o._id}>
                <td className="text-xs font-mono">{o._id.slice(-8)}</td>
                <td>{o.listingId?.title}</td>
                <td>{o.buyerId?.name}</td>
                <td>৳ {o.amount}</td>
                <td className="capitalize">{o.paymentStatus}</td>
                <td className="capitalize">{o.status}</td>
                <td>{(o.status === "confirmed" || o.status === "pending") && o.paymentStatus === "paid" && <button className="btn btn-xs btn-brand" onClick={() => markShipped(o._id)}>Mark Shipped</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
