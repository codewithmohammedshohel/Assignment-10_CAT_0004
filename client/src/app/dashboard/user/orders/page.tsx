"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell from "@/components/layout/DashboardShell";
import { useRequireAuth } from "@/lib/useRequireAuth";
import api, { getErrorMessage } from "@/lib/api";

const nav = [
  { href: "/dashboard/user", label: "Overview" },
  { href: "/dashboard/user/orders", label: "My Orders" },
  { href: "/dashboard/user/wishlist", label: "Wishlist" },
  { href: "/dashboard/user/reviews", label: "My Reviews" },
  { href: "/dashboard/user/become-seller", label: "Become a Seller" },
  { href: "/dashboard/user/profile", label: "Profile" },
];

export default function UserOrdersPage() {
  const { allowed } = useRequireAuth(["user", "seller"]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const load = async () => { try { const res = await api.get("/orders/mine"); setOrders(res.data.data || []); } finally { setLoading(false); } };
  useEffect(() => { if (allowed) load(); }, [allowed]);

  const markDelivered = async (id: string) => {
    try { await api.patch(`/orders/${id}/status`, { status: "delivered" }); toast.success("Order marked as delivered"); load(); }
    catch (err) { toast.error(getErrorMessage(err)); }
  };

  return (
    <DashboardShell title="My Orders" nav={nav}>
      <div className="card-soft overflow-x-auto">
        {loading ? <div className="p-8 text-center"><span className="loading loading-spinner" /></div> : (
          <table className="table">
            <thead><tr><th>Order</th><th>Listing</th><th>Amount</th><th>Payment</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {orders.length === 0 && <tr><td colSpan={6} className="text-center text-neutral/50 py-8">No orders yet.</td></tr>}
              {orders.map((o) => (
                <tr key={o._id}>
                  <td className="text-xs font-mono">{o._id.slice(-8)}</td>
                  <td>{o.listingId?.title || "Listing"}</td>
                  <td>৳ {o.amount}</td>
                  <td><span className="badge badge-sm capitalize">{o.paymentStatus}</span></td>
                  <td><span className="badge badge-sm capitalize">{o.status}</span></td>
                  <td className="flex gap-2">
                    <a className="btn btn-xs btn-ghost text-brand" href={`/dashboard/user/orders/${o._id}`}>Details</a>
                    {o.status === "shipped" && <button className="btn btn-xs btn-brand" onClick={() => markDelivered(o._id)}>Mark Delivered</button>}
                    {o.status === "delivered" && <a className="btn btn-xs btn-outline" href={`/dashboard/user/reviews?orderId=${o._id}&listingId=${o.listingId?._id || o.listingId}&sellerId=${o.sellerId?._id || o.sellerId}`}>Leave Review</a>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </DashboardShell>
  );
}
