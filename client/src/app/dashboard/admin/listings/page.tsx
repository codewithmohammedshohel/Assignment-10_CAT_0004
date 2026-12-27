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

export default function AdminListingsPage() {
  useRequireAuth(["admin"]);
  const [listings, setListings] = useState<any[]>([]);
  const [status, setStatus] = useState("");
  const load = async () => { const q = status ? `?status=${status}&limit=50` : "?limit=50"; const res = await api.get(`/listings${q}`); setListings(res.data.data || []); };
  useEffect(() => { load(); }, [status]);
  const act = async (id: string, body: any) => { try { await api.patch(`/listings/${id}/admin`, body); toast.success("Listing updated"); load(); } catch (err) { toast.error(getErrorMessage(err)); } };
  return (
    <DashboardShell title="Manage Listings" nav={nav}>
      <div className="mb-4"><select className="select select-bordered select-sm" value={status} onChange={e => setStatus(e.target.value)}><option value="">All statuses</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="sold">Sold</option></select></div>
      <div className="card-soft overflow-x-auto">
        <table className="table table-sm">
          <thead><tr><th>Title</th><th>Seller</th><th>Price</th><th>Status</th><th>Featured</th><th>Actions</th></tr></thead>
          <tbody>
            {listings.map(l => (
              <tr key={l._id}>
                <td>{l.title}</td><td>{l.sellerId?.name}</td><td>৳ {l.price}</td><td className="capitalize">{l.status}</td><td>{l.isFeatured ? "Yes" : "No"}</td>
                <td className="flex gap-1 flex-wrap">
                  {l.status === "pending" && <button className="btn btn-xs btn-success" onClick={() => act(l._id, { status: "approved" })}>Approve</button>}
                  {l.status !== "rejected" && <button className="btn btn-xs btn-error btn-outline" onClick={() => act(l._id, { status: "rejected" })}>Reject</button>}
                  <button className="btn btn-xs btn-outline" onClick={() => act(l._id, { isFeatured: !l.isFeatured })}>{l.isFeatured ? "Unfeature" : "Feature"}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
