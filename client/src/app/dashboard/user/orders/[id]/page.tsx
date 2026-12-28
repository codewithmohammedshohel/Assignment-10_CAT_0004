"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";
import { ArrowLeft, Download, Star } from "lucide-react";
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

const steps = ["pending", "confirmed", "shipped", "delivered"];

export default function OrderDetailsPage() {
  const { allowed } = useRequireAuth(["user", "seller"]);
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const load = useCallback(async () => {
    if (!id || !allowed) return;
    try {
      const res = await api.get(`/orders/${id}`);
      setOrder(res.data.data);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to load order"));
    } finally {
      setLoading(false);
    }
  }, [id, allowed]);

  useEffect(() => { load(); }, [load]);

  const markDelivered = async () => {
    setUpdating(true);
    try {
      await api.patch(`/orders/${id}/status`, { status: "delivered" });
      toast.success("Order marked as delivered. You can now leave a review!");
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUpdating(false);
    }
  };

  const downloadReceipt = () => {
    if (!order) return;
    const content = [
      "BECHEDAW.COM — PAYMENT RECEIPT",
      "================================",
      `Order ID: ${order._id}`,
      `Date: ${new Date(order.createdAt).toLocaleString()}`,
      `Item: ${order.listingId?.title || "Listing"}`,
      `Buyer: ${order.buyerId?.name || ""} (${order.buyerId?.email || ""})`,
      `Seller: ${order.sellerId?.businessName || order.sellerId?.name || ""}`,
      `Shipping Address: ${order.shippingAddress}`,
      `Amount: BDT ${order.amount}`,
      `Payment Status: ${order.paymentStatus}`,
      `Order Status: ${order.status}`,
      "================================",
      "Thank you for shopping on Bechedaw.com",
    ].join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bechedaw-receipt-${order._id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const currentStep = steps.indexOf(order?.status);

  return (
    <DashboardShell title="Order Details" nav={nav}>
      <Link href="/dashboard/user/orders" className="btn btn-ghost btn-sm text-brand mb-4">
        <ArrowLeft size={15} /> Back to My Orders
      </Link>

      {loading ? (
        <div className="card-soft p-10 text-center"><span className="loading loading-spinner loading-lg text-brand" /></div>
      ) : !order ? (
        <div className="card-soft p-10 text-center">Order not found.</div>
      ) : (
        <div className="space-y-6">
          <div className="card-soft p-6">
            <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">
              <img
                src={order.listingId?.images?.[0] || "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=400&q=80"}
                alt={order.listingId?.title}
                className="w-32 h-32 rounded-2xl object-cover border border-base-300"
              />
              <div className="flex-1">
                <p className="text-xs font-mono text-neutral/50">ORDER #{order._id}</p>
                <h2 className="text-xl font-bold mt-1">{order.listingId?.title || "Listing"}</h2>
                <p className="text-brand font-bold text-2xl mt-2">৳ {order.amount?.toLocaleString()}</p>
                <p className="text-sm text-neutral/60 mt-2">Placed on {new Date(order.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="flex flex-col gap-2">
                <span className="badge badge-lg capitalize badge-outline">Payment: {order.paymentStatus}</span>
                <span className="badge badge-lg capitalize badge-primary">Order: {order.status}</span>
              </div>
            </div>
          </div>

          <div className="card-soft p-6">
            <h3 className="font-semibold mb-5">Order Timeline</h3>
            <ul className="steps steps-horizontal w-full">
              {steps.map((step, i) => (
                <li key={step} className={`step ${i <= currentStep ? "step-primary" : ""} capitalize`}>{step}</li>
              ))}
            </ul>
            {order.status === "cancelled" && <p className="text-sm text-error mt-3">This order was cancelled.</p>}
            {order.status === "refunded" && <p className="text-sm text-warning mt-3">This order was refunded.</p>}
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="card-soft p-6 space-y-2 text-sm">
              <h3 className="font-semibold mb-2">Shipping & Buyer</h3>
              <p><span className="text-neutral/50">Buyer:</span> {order.buyerId?.name} ({order.buyerId?.email})</p>
              <p><span className="text-neutral/50">Phone:</span> {order.buyerId?.phone || "—"}</p>
              <p><span className="text-neutral/50">Address:</span> {order.shippingAddress}</p>
              <p><span className="text-neutral/50">Condition:</span> <span className="capitalize">{order.listingId?.condition || "—"}</span></p>
              <p><span className="text-neutral/50">Item location:</span> {order.listingId?.location || "—"}</p>
            </div>
            <div className="card-soft p-6 space-y-2 text-sm">
              <h3 className="font-semibold mb-2">Seller</h3>
              <p><span className="text-neutral/50">Name:</span> {order.sellerId?.name}</p>
              <p><span className="text-neutral/50">Business:</span> {order.sellerId?.businessName || "—"}</p>
              <p><span className="text-neutral/50">Email:</span> {order.sellerId?.email}</p>
            </div>
          </div>

          <div className="card-soft p-6 flex flex-wrap gap-3">
            {["shipped", "confirmed"].includes(order.status) && (
              <button className="btn btn-brand" onClick={markDelivered} disabled={updating}>
                {updating ? <span className="loading loading-spinner loading-sm" /> : "Mark as Delivered"}
              </button>
            )}
            {order.status === "delivered" && (
              <Link className="btn btn-brand" href={`/dashboard/user/reviews?orderId=${order._id}&listingId=${order.listingId?._id || order.listingId}&sellerId=${order.sellerId?._id || order.sellerId}`}>
                <Star size={16} /> Leave a Review
              </Link>
            )}
            {order.paymentStatus === "paid" && (
              <button className="btn btn-outline" onClick={downloadReceipt}>
                <Download size={16} /> Download Receipt
              </button>
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
