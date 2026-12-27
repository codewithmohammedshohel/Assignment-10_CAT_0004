"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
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

function ReviewsContent() {
  useRequireAuth(["user"]);
  const sp = useSearchParams();
  const [reviews, setReviews] = useState<any[]>([]);
  const [form, setForm] = useState({ orderId: sp.get("orderId") || "", rating: 5, comment: "" });
  const load = async () => { const res = await api.get("/reviews/mine"); setReviews(res.data.data || []); };
  useEffect(() => { load(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/reviews", form);
      toast.success("Review submitted");
      setForm({ orderId: "", rating: 5, comment: "" });
      load();
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  return (
    <DashboardShell title="My Reviews" nav={nav}>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card-soft p-6">
          <h2 className="font-semibold mb-4">Leave a Review</h2>
          <form onSubmit={submit} className="space-y-4">
            <div><label className="label"><span className="label-text">Order ID *</span></label><input className="input input-bordered w-full" required value={form.orderId} onChange={(e) => setForm({ ...form, orderId: e.target.value })} placeholder="Delivered order ID" /></div>
            <div><label className="label"><span className="label-text">Rating</span></label><select className="select select-bordered w-full" value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}>{[5,4,3,2,1].map(n => <option key={n} value={n}>{n} Star{n>1?"s":""}</option>)}</select></div>
            <div><label className="label"><span className="label-text">Comment *</span></label><textarea className="textarea textarea-bordered w-full" required value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} /></div>
            <button className="btn btn-brand">Submit Review</button>
          </form>
          <p className="text-xs text-neutral/50 mt-3">Reviews are allowed only for delivered orders and only once per order.</p>
        </div>
        <div className="card-soft p-6">
          <h2 className="font-semibold mb-4">Your Reviews</h2>
          <div className="space-y-4">
            {reviews.length === 0 && <p className="text-sm text-neutral/50">No reviews yet.</p>}
            {reviews.map((r) => (
              <div key={r._id} className="border-b border-base-200 pb-3">
                <p className="font-medium">{r.listingId?.title || "Listing"} <span className="text-amber-500">★ {r.rating}</span></p>
                <p className="text-sm text-neutral/60 mt-1">{r.comment}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}

export default function UserReviewsPage() {
  return <Suspense fallback={<div className="p-10 text-center"><span className="loading loading-spinner" /></div>}><ReviewsContent /></Suspense>;
}
