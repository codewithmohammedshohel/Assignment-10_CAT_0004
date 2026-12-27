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

export default function SellerPurchasesPage() {
  useRequireAuth(["seller"]);
  const [orders, setOrders] = useState<any[]>([]);
  const load = async () => { try { const res = await api.get("/orders/mine?type=purchases"); setOrders(res.data.data || []); } catch {} };
  useEffect(() => { load(); }, []);
  const markDelivered = async (id: string) => {
    try { await api.patch(`/orders/${id}/status`, { status: "delivered" }); toast.success("Marked delivered"); load(); } catch (err) { toast.error(getErrorMessage(err)); }
  };
  return (
    <DashboardShell title="My Purchases" nav={nav}>
      <div className="card-soft overflow-x-auto">
        <table className="table">
          <thead><tr><th>Order</th><th>Listing</th><th>Amount</th><th>Payment</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {orders.length === 0 && <tr><td colSpan={6} className="text-center text-neutral/50 py-8">No purchases yet.</td></tr>}
            {orders.map((o) => (
              <tr key={o._id}>
                <td className="text-xs font-mono">{o._id.slice(-8)}</td>
                <td>{o.listingId?.title}</td>
                <td>৳ {o.amount}</td>
                <td className="capitalize">{o.paymentStatus}</td>
                <td className="capitalize">{o.status}</td>
                <td>{o.status === "shipped" && <button className="btn btn-xs btn-brand" onClick={() => markDelivered(o._id)}>Mark Delivered</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
