"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell from "@/components/layout/DashboardShell";
import { useRequireAuth } from "@/lib/useRequireAuth";
import api, { getErrorMessage } from "@/lib/api";
import { useAuth } from "@/components/providers/AuthProvider";

const nav = [
  { href: "/dashboard/user", label: "Overview" },
  { href: "/dashboard/user/orders", label: "My Orders" },
  { href: "/dashboard/user/wishlist", label: "Wishlist" },
  { href: "/dashboard/user/reviews", label: "My Reviews" },
  { href: "/dashboard/user/become-seller", label: "Become a Seller" },
  { href: "/dashboard/user/profile", label: "Profile" },
];

export default function UserProfilePage() {
  useRequireAuth();
  const { refresh } = useAuth();
  const [form, setForm] = useState({ name: "", profileImage: "", phone: "", address: "" });
  useEffect(() => { api.get("/users/me/profile").then(r => { const u = r.data.data; setForm({ name: u.name || "", profileImage: u.profileImage || "", phone: u.phone || "", address: u.address || "" }); }); }, []);
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await api.patch("/users/me/profile", form); toast.success("Profile updated"); refresh(); } catch (err) { toast.error(getErrorMessage(err)); }
  };
  return (
    <DashboardShell title="Profile Settings" nav={nav}>
      <form onSubmit={save} className="card-soft p-6 max-w-2xl space-y-4">
        <div><label className="label"><span className="label-text">Name</span></label><input className="input input-bordered w-full" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
        <div><label className="label"><span className="label-text">Profile Image URL</span></label><input className="input input-bordered w-full" value={form.profileImage} onChange={e => setForm({ ...form, profileImage: e.target.value })} /></div>
        <div><label className="label"><span className="label-text">Phone</span></label><input className="input input-bordered w-full" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
        <div><label className="label"><span className="label-text">Address</span></label><input className="input input-bordered w-full" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} /></div>
        <button className="btn btn-brand">Save Changes</button>
      </form>
    </DashboardShell>
  );
}
