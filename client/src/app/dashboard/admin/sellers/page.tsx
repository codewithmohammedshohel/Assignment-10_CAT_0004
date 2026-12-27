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

export default function AdminSellersPage() {
  useRequireAuth(["admin"]);
  const [apps, setApps] = useState<any[]>([]);
  const [sellers, setSellers] = useState<any[]>([]);
  const load = async () => {
    const [a, s] = await Promise.all([api.get("/seller-applications"), api.get("/users?role=seller")]);
    setApps(a.data.data || []); setSellers(s.data.data || []);
  };
  useEffect(() => { load(); }, []);
  const review = async (id: string, status: "approved" | "rejected") => { try { await api.patch(`/seller-applications/${id}/review`, { status }); toast.success(`Application ${status}`); load(); } catch (err) { toast.error(getErrorMessage(err)); } };
  const setSeller = async (id: string, body: any) => { try { await api.patch(`/users/${id}/status`, body); toast.success("Seller updated"); load(); } catch (err) { toast.error(getErrorMessage(err)); } };

  return (
    <DashboardShell title="Manage Sellers" nav={nav}>
      <div className="space-y-8">
        <div className="card-soft p-5">
          <h2 className="font-semibold mb-4">Seller Applications</h2>
          <div className="overflow-x-auto">
            <table className="table table-sm">
              <thead><tr><th>User</th><th>Business</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {apps.length === 0 && <tr><td colSpan={4} className="text-neutral/50">No applications.</td></tr>}
                {apps.map(a => (
                  <tr key={a._id}><td>{a.userId?.name}<div className="text-xs text-neutral/50">{a.userId?.email}</div></td><td>{a.businessName}<div className="text-xs text-neutral/50 line-clamp-1">{a.businessDescription}</div></td><td className="capitalize">{a.status}</td><td className="flex gap-2">{a.status === "pending" && <><button className="btn btn-xs btn-success" onClick={() => review(a._id, "approved")}>Approve</button><button className="btn btn-xs btn-error btn-outline" onClick={() => review(a._id, "rejected")}>Reject</button></>}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card-soft p-5">
          <h2 className="font-semibold mb-4">Seller Accounts</h2>
          <div className="overflow-x-auto">
            <table className="table table-sm">
              <thead><tr><th>Name</th><th>Email</th><th>Seller Status</th><th>Account</th><th>Actions</th></tr></thead>
              <tbody>
                {sellers.map(s => (
                  <tr key={s._id}><td>{s.name}</td><td>{s.email}</td><td className="capitalize">{s.sellerStatus || "-"}</td><td>{s.isBanned ? "Banned" : "Active"}</td><td className="flex gap-2"><button className="btn btn-xs" onClick={() => setSeller(s._id, { isBanned: !s.isBanned })}>{s.isBanned ? "Unban" : "Ban"}</button>{s.sellerStatus !== "approved" && <button className="btn btn-xs btn-outline" onClick={() => setSeller(s._id, { sellerStatus: "approved" })}>Approve</button>}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
