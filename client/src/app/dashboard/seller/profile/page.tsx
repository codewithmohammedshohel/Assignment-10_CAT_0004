"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell from "@/components/layout/DashboardShell";
import { useRequireAuth } from "@/lib/useRequireAuth";
import api, { getErrorMessage } from "@/lib/api";
import { useAuth } from "@/components/providers/AuthProvider";

const nav = [
  { href: "/dashboard/seller", label: "Overview" },
  { href: "/dashboard/seller/listings", label: "My Listings" },
  { href: "/dashboard/seller/listings/create", label: "Create Listing" },
  { href: "/dashboard/seller/sales", label: "My Sales" },
  { href: "/dashboard/seller/purchases", label: "My Purchases" },
  { href: "/dashboard/seller/profile", label: "Profile" },
];

export default function SellerProfilePage() {
  useRequireAuth(["seller"]);
  const { refresh } = useAuth();
  const [form, setForm] = useState({ name: "", profileImage: "", phone: "", address: "", businessName: "", businessDescription: "" });
  useEffect(() => { api.get("/users/me/profile").then(r => { const u = r.data.data; setForm({ name: u.name || "", profileImage: u.profileImage || "", phone: u.phone || "", address: u.address || "", businessName: u.businessName || "", businessDescription: u.businessDescription || "" }); }); }, []);
  const save = async (e: React.FormEvent) => { e.preventDefault(); try { await api.patch("/users/me/profile", form); toast.success("Profile updated"); refresh(); } catch (err) { toast.error(getErrorMessage(err)); } };
  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));
  return (
    <DashboardShell title="Seller Profile" nav={nav}>
      <form onSubmit={save} className="card-soft p-6 max-w-2xl grid grid-cols-1 md:grid-cols-2 gap-4">
        <div><label className="label"><span className="label-text">Name</span></label><input className="input input-bordered w-full" value={form.name} onChange={e => set("name", e.target.value)} /></div>
        <div><label className="label"><span className="label-text">Phone</span></label><input className="input input-bordered w-full" value={form.phone} onChange={e => set("phone", e.target.value)} /></div>
        <div className="md:col-span-2"><label className="label"><span className="label-text">Profile Image URL</span></label><input className="input input-bordered w-full" value={form.profileImage} onChange={e => set("profileImage", e.target.value)} /></div>
        <div className="md:col-span-2"><label className="label"><span className="label-text">Address</span></label><input className="input input-bordered w-full" value={form.address} onChange={e => set("address", e.target.value)} /></div>
        <div className="md:col-span-2"><label className="label"><span className="label-text">Business Name</span></label><input className="input input-bordered w-full" value={form.businessName} onChange={e => set("businessName", e.target.value)} /></div>
        <div className="md:col-span-2"><label className="label"><span className="label-text">Business Description</span></label><textarea className="textarea textarea-bordered w-full" value={form.businessDescription} onChange={e => set("businessDescription", e.target.value)} /></div>
        <div className="md:col-span-2"><button className="btn btn-brand">Save Changes</button></div>
      </form>
    </DashboardShell>
  );
}
