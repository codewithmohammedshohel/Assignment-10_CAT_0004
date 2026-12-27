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

export default function AdminCategoriesPage() {
  useRequireAuth(["admin"]);
  const [cats, setCats] = useState<any[]>([]);
  const [form, setForm] = useState({ name: "", description: "", image: "" });
  const load = async () => { const res = await api.get("/categories"); setCats(res.data.data || []); };
  useEffect(() => { load(); }, []);
  const create = async (e: React.FormEvent) => { e.preventDefault(); try { await api.post("/categories", form); toast.success("Category created"); setForm({ name: "", description: "", image: "" }); load(); } catch (err) { toast.error(getErrorMessage(err)); } };
  const remove = async (id: string) => { if (!confirm("Delete category?")) return; try { await api.delete(`/categories/${id}`); toast.success("Category deleted"); load(); } catch (err) { toast.error(getErrorMessage(err)); } };
  return (
    <DashboardShell title="Manage Categories" nav={nav}>
      <div className="grid lg:grid-cols-2 gap-6">
        <form onSubmit={create} className="card-soft p-5 space-y-3">
          <h2 className="font-semibold">Add Category</h2>
          <input className="input input-bordered w-full" placeholder="Name" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <input className="input input-bordered w-full" placeholder="Image URL" value={form.image} onChange={e => setForm({ ...form, image: e.target.value })} />
          <textarea className="textarea textarea-bordered w-full" placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          <button className="btn btn-brand btn-sm">Create Category</button>
        </form>
        <div className="card-soft p-5 overflow-x-auto">
          <h2 className="font-semibold mb-3">All Categories</h2>
          <table className="table table-sm"><thead><tr><th>Name</th><th>Active</th><th>Action</th></tr></thead><tbody>
            {cats.map(c => (<tr key={c._id}><td>{c.name}</td><td>{c.isActive ? "Yes" : "No"}</td><td><button className="btn btn-xs btn-error btn-outline" onClick={() => remove(c._id)}>Delete</button></td></tr>))}
          </tbody></table>
        </div>
      </div>
    </DashboardShell>
  );
}
