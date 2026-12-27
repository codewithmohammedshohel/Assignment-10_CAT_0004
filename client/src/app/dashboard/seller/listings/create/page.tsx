"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import DashboardShell from "@/components/layout/DashboardShell";
import { useRequireAuth } from "@/lib/useRequireAuth";
import api, { getErrorMessage } from "@/lib/api";
import { Category } from "@/types";

const nav = [
  { href: "/dashboard/seller", label: "Overview" },
  { href: "/dashboard/seller/listings", label: "My Listings" },
  { href: "/dashboard/seller/listings/create", label: "Create Listing" },
  { href: "/dashboard/seller/sales", label: "My Sales" },
  { href: "/dashboard/seller/purchases", label: "My Purchases" },
  { href: "/dashboard/seller/profile", label: "Profile" },
];

export default function CreateListingPage() {
  const { user } = useRequireAuth(["seller"]);
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState({ title: "", description: "", categoryId: "", condition: "used", price: "", location: "", images: "" });
  const [loading, setLoading] = useState(false);
  useEffect(() => { api.get("/categories").then(r => setCategories(r.data.data || [])).catch(() => {}); }, []);
  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (user?.sellerStatus !== "approved") return toast.error("Seller account not approved yet");
    setLoading(true);
    try {
      const images = form.images.split(",").map(s => s.trim()).filter(Boolean);
      await api.post("/listings", { ...form, price: Number(form.price), images });
      toast.success("Listing submitted for admin approval");
      router.push("/dashboard/seller/listings");
    } catch (err) { toast.error(getErrorMessage(err)); } finally { setLoading(false); }
  };

  return (
    <DashboardShell title="Create Listing" nav={nav}>
      <form onSubmit={submit} className="card-soft p-6 max-w-3xl grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2"><label className="label"><span className="label-text">Title *</span></label><input required className="input input-bordered w-full" value={form.title} onChange={e => set("title", e.target.value)} /></div>
        <div className="md:col-span-2"><label className="label"><span className="label-text">Description *</span></label><textarea required className="textarea textarea-bordered w-full h-28" value={form.description} onChange={e => set("description", e.target.value)} /></div>
        <div><label className="label"><span className="label-text">Category *</span></label><select required className="select select-bordered w-full" value={form.categoryId} onChange={e => set("categoryId", e.target.value)}><option value="">Select category</option>{categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}</select></div>
        <div><label className="label"><span className="label-text">Condition *</span></label><select className="select select-bordered w-full" value={form.condition} onChange={e => set("condition", e.target.value)}><option value="new">New</option><option value="like-new">Like New</option><option value="used">Used</option><option value="refurbished">Refurbished</option></select></div>
        <div><label className="label"><span className="label-text">Price (BDT) *</span></label><input required type="number" min="0" className="input input-bordered w-full" value={form.price} onChange={e => set("price", e.target.value)} /></div>
        <div><label className="label"><span className="label-text">Location *</span></label><input required className="input input-bordered w-full" value={form.location} onChange={e => set("location", e.target.value)} placeholder="e.g. Dhaka" /></div>
        <div className="md:col-span-2"><label className="label"><span className="label-text">Image URLs * (comma separated)</span></label><input required className="input input-bordered w-full" value={form.images} onChange={e => set("images", e.target.value)} placeholder="https://..., https://..." /></div>
        <div className="md:col-span-2"><button className="btn btn-brand" disabled={loading}>{loading ? "Submitting..." : "Submit for Approval"}</button></div>
      </form>
    </DashboardShell>
  );
}
