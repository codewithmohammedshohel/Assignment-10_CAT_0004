"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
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

export default function EditListingPage() {
  useRequireAuth(["seller"]);
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<any>(null);
  useEffect(() => {
    api.get("/categories").then(r => setCategories(r.data.data || []));
    api.get(`/listings/${id}`).then(r => {
      const l = r.data.data;
      setForm({ title: l.title, description: l.description, categoryId: l.categoryId?._id || l.categoryId, condition: l.condition, price: l.price, location: l.location, images: (l.images || []).join(", ") });
    });
  }, [id]);
  const set = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }));
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const images = form.images.split(",").map((s: string) => s.trim()).filter(Boolean);
      await api.patch(`/listings/${id}`, { ...form, price: Number(form.price), images });
      toast.success("Listing updated"); router.push("/dashboard/seller/listings");
    } catch (err) { toast.error(getErrorMessage(err)); }
  };
  if (!form) return <div className="p-10 text-center"><span className="loading loading-spinner" /></div>;
  return (
    <DashboardShell title="Edit Listing" nav={nav}>
      <form onSubmit={submit} className="card-soft p-6 max-w-3xl grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2"><label className="label"><span className="label-text">Title</span></label><input className="input input-bordered w-full" value={form.title} onChange={e => set("title", e.target.value)} /></div>
        <div className="md:col-span-2"><label className="label"><span className="label-text">Description</span></label><textarea className="textarea textarea-bordered w-full h-28" value={form.description} onChange={e => set("description", e.target.value)} /></div>
        <div><label className="label"><span className="label-text">Category</span></label><select className="select select-bordered w-full" value={form.categoryId} onChange={e => set("categoryId", e.target.value)}>{categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}</select></div>
        <div><label className="label"><span className="label-text">Condition</span></label><select className="select select-bordered w-full" value={form.condition} onChange={e => set("condition", e.target.value)}><option value="new">New</option><option value="like-new">Like New</option><option value="used">Used</option><option value="refurbished">Refurbished</option></select></div>
        <div><label className="label"><span className="label-text">Price</span></label><input type="number" min="0" className="input input-bordered w-full" value={form.price} onChange={e => set("price", e.target.value)} /></div>
        <div><label className="label"><span className="label-text">Location</span></label><input className="input input-bordered w-full" value={form.location} onChange={e => set("location", e.target.value)} /></div>
        <div className="md:col-span-2"><label className="label"><span className="label-text">Image URLs (comma separated)</span></label><input className="input input-bordered w-full" value={form.images} onChange={e => set("images", e.target.value)} /></div>
        <div className="md:col-span-2"><button className="btn btn-brand">Save Changes</button></div>
      </form>
    </DashboardShell>
  );
}
