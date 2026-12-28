"use client";
import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import type { Stripe } from "@stripe/stripe-js";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "@/lib/api";
import { Order } from "@/types";
import { useRequireAuth } from "@/lib/useRequireAuth";

type PaymentData = {
  clientSecret: string | null;
  paymentId: string;
  transactionId: string;
  amount: number;
  demo?: boolean;
};

const stripeAppearance = {
  theme: "stripe" as const,
  variables: {
    colorPrimary: "#0f766e",
    borderRadius: "12px",
    fontFamily: "inherit",
  },
};

function StripePaymentForm({
  amount,
  onSuccess,
}: {
  amount: number;
  onSuccess: (transactionId: string) => Promise<void>;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setProcessing(true);
    setError("");
    try {
      const { error: stripeError, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}${window.location.pathname}?payment=return`,
        },
        redirect: "if_required",
      });
      if (stripeError) {
        setError(stripeError.message || "Payment could not be completed.");
        toast.error(stripeError.message || "Payment failed");
        return;
      }
      if (paymentIntent?.status === "succeeded") {
        await onSuccess(paymentIntent.id);
      } else if (paymentIntent) {
        setError(`Payment status: ${paymentIntent.status}. Please try again.`);
      }
    } catch (err) {
      setError(getErrorMessage(err, "Payment processing failed"));
    } finally {
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement />
      {error && <div className="alert alert-error text-sm">{error}</div>}
      <button className="btn btn-brand w-full" disabled={!stripe || processing}>
        {processing ? <span className="loading loading-spinner loading-sm" /> : `Pay ৳ ${amount.toLocaleString()} Securely`}
      </button>
    </form>
  );
}

export default function CheckoutPage() {
  const { user, allowed } = useRequireAuth();
  const { orderId } = useParams<{ orderId: string }>();
  const router = useRouter();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [payment, setPayment] = useState<PaymentData | null>(null);
  const [publishableKey, setPublishableKey] = useState("");
  const [demoMode, setDemoMode] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const stripePromise: Promise<Stripe | null> | null = useMemo(
    () => (publishableKey ? loadStripe(publishableKey) : null),
    [publishableKey]
  );

  const confirmBackend = async (transactionId: string, currentOrder?: Order | null) => {
    const targetOrder = currentOrder || order;
    if (!targetOrder || !transactionId) return;
    setPaying(true);
    try {
      await api.post("/payments/confirm", { orderId: targetOrder._id, transactionId });
      toast.success("Payment successful! Order confirmed.");
      sessionStorage.removeItem(`bechedaw_payment_${targetOrder._id}`);
      router.push(user?.role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders");
    } catch (err) {
      toast.error(getErrorMessage(err, "Payment verification failed"));
    } finally {
      setPaying(false);
    }
  };

  useEffect(() => {
    if (!allowed || !orderId) return;
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const [orderRes, configRes] = await Promise.all([
          api.get(`/orders/${orderId}`),
          api.get("/payments/config").catch(() => ({ data: { data: { publishableKey: "", demoMode: false } } })),
        ]);
        if (!active) return;
        const loadedOrder: Order = orderRes.data.data;
        setOrder(loadedOrder);
        setPublishableKey(configRes.data?.data?.publishableKey || "");
        setDemoMode(!!configRes.data?.data?.demoMode);

        // Handle redirect return from 3DS / hosted payment methods
        const params = new URLSearchParams(window.location.search);
        if (params.get("payment") === "return" && loadedOrder.paymentStatus !== "paid") {
          const txn = params.get("payment_intent") || sessionStorage.getItem(`bechedaw_payment_${orderId}`);
          if (txn) await confirmBackend(txn, loadedOrder);
        }
      } catch (err) {
        if (active) toast.error(getErrorMessage(err, "Failed to load order"));
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allowed, orderId]);

  const initiatePayment = async () => {
    if (!order) return;
    setPaying(true);
    setErrorMsg("");
    try {
      const res = await api.post("/payments/create-intent", { orderId: order._id });
      const data: PaymentData = res.data.data;
      setPayment(data);
      sessionStorage.setItem(`bechedaw_payment_${order._id}`, data.transactionId);
      if (!data.clientSecret) toast.success(res.data.message || "Demo payment initiated");
    } catch (err) {
      setErrorMsg(getErrorMessage(err, "Payment initiation failed"));
      toast.error(getErrorMessage(err, "Payment initiation failed"));
    } finally {
      setPaying(false);
    }
  };

  if (loading) return <div className="container-shell py-20 text-center"><span className="loading loading-spinner loading-lg text-brand" /></div>;
  if (!order) return <div className="container-shell py-20 text-center">Order not found.</div>;

  const listing: any = order.listingId;
  const canPay = !["paid"].includes(order.paymentStatus) && !["cancelled", "refunded"].includes(order.status);
  const showStripeElements = !!(payment?.clientSecret && stripePromise && publishableKey);

  return (
    <div className="container-shell py-10 max-w-3xl">
      <h1 className="text-3xl font-bold">Checkout</h1>
      <p className="text-neutral/60 mt-2">Confirm your order and complete secure payment.</p>

      <div className="card-soft p-6 mt-6 space-y-5">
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
          <div className="alert alert-success">
            <div>
              <p className="font-semibold">Payment already completed for this order.</p>
              <button className="btn btn-sm btn-brand mt-2" onClick={() => router.push(user?.role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders")}>View My Orders</button>
            </div>
          </div>
        ) : !canPay ? (
          <div className="alert alert-warning">This order is {order.status} and cannot be paid.</div>
        ) : errorMsg && !payment ? (
          <div className="space-y-3">
            <div className="alert alert-error text-sm">{errorMsg}</div>
            <button className="btn btn-brand w-full" onClick={initiatePayment} disabled={paying}>Retry Payment</button>
          </div>
        ) : showStripeElements ? (
          <div className="space-y-3">
            <div className="text-sm font-medium">Secure card payment powered by Stripe</div>
            <Elements stripe={stripePromise} options={{ clientSecret: payment.clientSecret || undefined, appearance: stripeAppearance }}>
              <StripePaymentForm amount={order.amount} onSuccess={(txn) => confirmBackend(txn || payment!.transactionId)} />
            </Elements>
            <p className="text-xs text-neutral/50">The backend verifies Stripe&apos;s PaymentIntent and uses the database amount only.</p>
          </div>
        ) : !payment ? (
          <div className="space-y-3">
            <button className="btn btn-brand w-full" onClick={initiatePayment} disabled={paying}>
              {paying ? <span className="loading loading-spinner loading-sm" /> : "Proceed to Secure Payment"}
            </button>
            <p className="text-xs text-neutral/50">The backend creates the payment intent and retrieves the amount from the database. Frontend values are never trusted.</p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="alert bg-brand/5 border-brand/20 text-sm">
              <div>
                <p className="font-medium">Demo payment initiated</p>
                <p className="text-neutral/60">Transaction: {payment.transactionId}</p>
                <p className="text-amber-700 mt-1">No Stripe key is configured on the server. Click confirm to simulate a verified payment.</p>
              </div>
            </div>
            <button className="btn btn-brand w-full" onClick={() => confirmBackend(payment.transactionId)} disabled={paying}>
              {paying ? <span className="loading loading-spinner loading-sm" /> : "Confirm & Verify Payment"}
            </button>
          </div>
        )}

        {demoMode && !payment && (
          <p className="text-xs text-amber-700">Live Stripe keys are not configured on this deployment; checkout will run in demo mode.</p>
        )}
      </div>
    </div>
  );
}
