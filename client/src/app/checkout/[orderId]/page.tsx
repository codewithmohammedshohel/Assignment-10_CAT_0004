"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "@/lib/api";
import { Order } from "@/types";
import { useRequireAuth } from "@/lib/useRequireAuth";

export default function CheckoutPage() {
  const { user, allowed } = useRequireAuth();
  const { orderId } = useParams<{ orderId: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [payment, setPayment] = useState<any>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/orders/${orderId}`);
        setOrder(res.data.data);
      } catch (err) {
        toast.error(getErrorMessage(err, "Failed to load order"));
      } finally {
        setLoading(false);
      }
    };
    if (orderId && allowed) load();
  }, [orderId, allowed]);

  const initiatePayment = async () => {
    if (!order) return;
    setPaying(true);
    try {
      const res = await api.post("/payments/create-intent", { orderId: order._id });
      setPayment(res.data.data);
      toast.success(res.data.message || "Payment initiated");
      // In demo mode or when no client secret flow is used, confirm immediately on user action below.
    } catch (err) {
      toast.error(getErrorMessage(err, "Payment initiation failed"));
    } finally {
      setPaying(false);
    }
  };

  const confirmPayment = async () => {
    if (!order || !payment?.transactionId) return;
    setPaying(true);
    try {
      const res = await api.post("/payments/confirm", { orderId: order._id, transactionId: payment.transactionId });
      toast.success("Payment successful! Order confirmed.");
      router.push(user?.role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders");
    } catch (err) {
      toast.error(getErrorMessage(err, "Payment verification failed"));
    } finally {
      setPaying(false);
    }
  };

  if (loading) return <div className="container-shell py-20 text-center"><span className="loading loading-spinner loading-lg text-brand" /></div>;
  if (!order) return <div className="container-shell py-20 text-center">Order not found.</div>;

  const listing: any = order.listingId;

  return (
    <div className="container-shell py-10 max-w-3xl">
      <h1 className="text-3xl font-bold">Checkout</h1>
      <p className="text-neutral/60 mt-2">Confirm your order and complete secure payment.</p>

      <div className="card-soft p-6 mt-6 space-y-4">
        <div className="flex gap-4 items-center">
          <img src={listing?.images?.[0] || "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=400&q=80"} alt={listing?.title} className="w-24 h-24 rounded-xl object-cover border border-base-300" />
          <div>
            <h2 className="font-semibold text-lg">{listing?.title || "Listing"}</h2>
            <p className="text-neutral/60 text-sm">Order ID: {order._id}</p>
            <p className="text-brand font-bold text-xl mt-1">৳ {order.amount.toLocaleString()}</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div className="bg-base-200 rounded-xl p-4">
            <p className="text-neutral/50">Shipping Address</p>
            <p className="font-medium mt-1">{order.shippingAddress}</p>
          </div>
          <div className="bg-base-200 rounded-xl p-4">
            <p className="text-neutral/50">Payment Status</p>
            <p className="font-medium mt-1 capitalize">{order.paymentStatus}</p>
          </div>
        </div>

        {order.paymentStatus === "paid" ? (
          <div className="alert alert-success">Payment already completed for this order.</div>
        ) : (
          <div className="space-y-3">
            {!payment ? (
              <button className="btn btn-brand w-full" onClick={initiatePayment} disabled={paying}>
                {paying ? <span className="loading loading-spinner loading-sm" /> : "Proceed to Secure Payment"}
              </button>
            ) : (
              <div className="space-y-3">
                <div className="alert bg-brand/5 border-brand/20 text-sm">
                  <div>
                    <p className="font-medium">Payment initiated</p>
                    <p className="text-neutral/60">Transaction: {payment.transactionId}</p>
                    {payment.demo && <p className="text-amber-700 mt-1">Demo mode (no Stripe key configured). Click confirm to simulate verified payment.</p>}
                    {payment.clientSecret && <p className="text-neutral/60 mt-1">Stripe PaymentIntent created. Complete confirmation after client-side Stripe processing.</p>}
                  </div>
                </div>
                <button className="btn btn-brand w-full" onClick={confirmPayment} disabled={paying}>
                  {paying ? <span className="loading loading-spinner loading-sm" /> : "Confirm & Verify Payment"}
                </button>
              </div>
            )}
            <p className="text-xs text-neutral/50">The backend verifies payment and retrieves the amount from the database. Frontend values are never trusted.</p>
          </div>
        )}
      </div>
    </div>
  );
}
