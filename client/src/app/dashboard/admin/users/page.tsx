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

export default function AdminUsersPage() {
  useRequireAuth(["admin"]);
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const load = async () => { const res = await api.get(`/users?search=${encodeURIComponent(search)}`); setUsers(res.data.data || []); };
  useEffect(() => { load(); }, []);
  const update = async (id: string, body: any) => { try { await api.patch(`/users/${id}/status`, body); toast.success("User updated"); load(); } catch (err) { toast.error(getErrorMessage(err)); } };
  return (
    <DashboardShell title="Manage Users" nav={nav}>
      <div className="flex gap-2 mb-4"><input className="input input-bordered input-sm" placeholder="Search name/email" value={search} onChange={e => setSearch(e.target.value)} /><button className="btn btn-sm btn-brand" onClick={load}>Search</button></div>
      <div className="card-soft overflow-x-auto">
        <table className="table">
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td><td>{u.email}</td><td className="capitalize">{u.role}</td>
                <td>{u.isBanned ? <span className="badge badge-error badge-sm">Banned</span> : <span className="badge badge-success badge-sm">Active</span>}</td>
                <td className="flex gap-2 flex-wrap">
                  <button className="btn btn-xs" onClick={() => update(u._id, { isBanned: !u.isBanned })}>{u.isBanned ? "Unban" : "Ban"}</button>
                  {u.role === "user" && <button className="btn btn-xs btn-outline" onClick={() => update(u._id, { role: "seller", sellerStatus: "approved" })}>Promote to Seller</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
