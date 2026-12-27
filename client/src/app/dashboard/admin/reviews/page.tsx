"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell from "@/components/layout/DashboardShell";
import { useRequireAuth } from "@/lib/useRequireAuth";
import api, { getErrorMessage } from "@/lib/api";

const nav = [
  { href: "/dashboard/admin", label: "Overview" },{ href: "/dashboard/admin/users", label: "Users" },{ href: "/dashboard/admin/sellers", label: "Sellers" },
  { href: "/dashboard/admin/listings", label: "Listings" },{ href: "/dashboard/admin/categories", label: "Categories" },{ href: "/dashboard/admin/orders", label: "Orders" },
  { href: "/dashboard/admin/transactions", label: "Transactions" },{ href: "/dashboard/admin/reviews", label: "Reviews" },
];

export default function AdminReviewsPage() {
  useRequireAuth(["admin"]);
  const [reviews, setReviews] = useState<any[]>([]);
  const load = async () => { const res = await api.get("/reviews/admin/all"); setReviews(res.data.data || []); };
  useEffect(() => { load(); }, []);
  const remove = async (id: string) => { if (!confirm("Remove this review?")) return; try { await api.delete(`/reviews/${id}`); toast.success("Review removed"); load(); } catch (err) { toast.error(getErrorMessage(err)); } };
  return (
    <DashboardShell title="Manage Reviews" nav={nav}>
      <div className="card-soft overflow-x-auto">
        <table className="table table-sm">
          <thead><tr><th>Listing</th><th>Reviewer</th><th>Seller</th><th>Rating</th><th>Comment</th><th>Action</th></tr></thead>
          <tbody>
            {reviews.map(r => (<tr key={r._id}><td>{r.listingId?.title}</td><td>{r.reviewerId?.name}</td><td>{r.sellerId?.name}</td><td>★ {r.rating}</td><td className="max-w-xs truncate">{r.comment}</td><td><button className="btn btn-xs btn-error btn-outline" onClick={() => remove(r._id)}>Remove</button></td></tr>))}
            {reviews.length === 0 && <tr><td colSpan={6} className="text-center text-neutral/50 py-8">No reviews found.</td></tr>}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
