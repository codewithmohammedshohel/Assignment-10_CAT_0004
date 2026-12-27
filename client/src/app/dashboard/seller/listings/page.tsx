"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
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

export default function SellerListingsPage() {
  useRequireAuth(["seller"]);
  const [listings, setListings] = useState<any[]>([]);
  const load = async () => { try { const res = await api.get("/listings/mine"); setListings(res.data.data || []); } catch {} };
  useEffect(() => { load(); }, []);
  const remove = async (id: string) => {
    if (!confirm("Delete this listing?")) return;
    try { await api.delete(`/listings/${id}`); toast.success("Listing removed"); load(); } catch (err) { toast.error(getErrorMessage(err)); }
  };
  return (
    <DashboardShell title="My Listings" nav={nav}>
      <div className="flex justify-between items-center mb-4">
        <p className="text-sm text-neutral/60">Manage your product listings.</p>
        <Link href="/dashboard/seller/listings/create" className="btn btn-brand btn-sm">Create Listing</Link>
      </div>
      <div className="card-soft overflow-x-auto">
        <table className="table">
          <thead><tr><th>Title</th><th>Price</th><th>Status</th><th>Views</th><th>Created</th><th>Actions</th></tr></thead>
          <tbody>
            {listings.length === 0 && <tr><td colSpan={6} className="text-center text-neutral/50 py-8">No listings yet.</td></tr>}
            {listings.map((l) => (
              <tr key={l._id}>
                <td className="font-medium">{l.title}</td>
                <td>৳ {l.price}</td>
                <td><span className="badge badge-sm capitalize">{l.status}</span></td>
                <td>{l.views}</td>
                <td>{new Date(l.createdAt).toLocaleDateString()}</td>
                <td className="flex gap-2">
                  <Link href={`/dashboard/seller/listings/${l._id}/edit`} className="btn btn-xs btn-outline">Edit</Link>
                  <button onClick={() => remove(l._id)} className="btn btn-xs btn-error btn-outline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
