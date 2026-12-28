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

export default function BecomeSellerDashboardPage() {
  const { user, allowed } = useRequireAuth(["user", "seller"]);
  const [app, setApp] = useState<any>(null);
  const [form, setForm] = useState({ businessName: "", businessDescription: "", nidOrDocument: "" });
  const load = async () => { try { const res = await api.get("/seller-applications/mine"); setApp(res.data.data); } catch {} };
  useEffect(() => { if (allowed) load(); }, [allowed]);

  const isPendingSeller = user?.role === "seller" && user?.sellerStatus === "pending";
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await api.post("/seller-applications", form); toast.success("Application submitted"); load(); }
    catch (err) { toast.error(getErrorMessage(err)); }
  };
  return (
    <DashboardShell title="Become a Seller" nav={nav}>
      <div className="card-soft p-6 max-w-2xl">
        {isPendingSeller && (
          <div className="alert alert-warning mb-5">
            <div>
              <p className="font-semibold">Your seller account is pending admin approval</p>
              <p className="text-sm">You can log in and browse, but listing creation unlocks once an admin approves your account.</p>
            </div>
          </div>
        )}
        {app ? (
          <div>
            <p className="font-semibold">Application Status: <span className="capitalize text-brand">{app.status}</span></p>
            <p className="text-sm text-neutral/60 mt-2">Business: {app.businessName}</p>
            <p className="text-sm text-neutral/60 mt-1">{app.businessDescription}</p>
            {app.status === "rejected" && <p className="mt-4 text-sm text-error">Your application was rejected. You may contact support or submit a new request later.</p>}
            {app.status === "approved" && <p className="mt-4 text-sm text-success">Approved! Please log in again to access the seller dashboard.</p>}
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <p className="text-sm text-neutral/60">Submit your seller application for admin review.</p>
            <div><label className="label"><span className="label-text">Business Name *</span></label><input required className="input input-bordered w-full" value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} /></div>
            <div><label className="label"><span className="label-text">Business Description *</span></label><textarea required className="textarea textarea-bordered w-full" value={form.businessDescription} onChange={(e) => setForm({ ...form, businessDescription: e.target.value })} /></div>
            <div><label className="label"><span className="label-text">NID / Document</span></label><input className="input input-bordered w-full" value={form.nidOrDocument} onChange={(e) => setForm({ ...form, nidOrDocument: e.target.value })} /></div>
            <button className="btn btn-brand">Submit Application</button>
          </form>
        )}
      </div>
    </DashboardShell>
  );
}
