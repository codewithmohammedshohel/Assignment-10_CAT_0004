"use client";
import { useEffect, useState } from "react";
import DashboardShell from "@/components/layout/DashboardShell";
import { useRequireAuth } from "@/lib/useRequireAuth";
import api from "@/lib/api";

const nav = [
  { href: "/dashboard/admin", label: "Overview" },{ href: "/dashboard/admin/users", label: "Users" },{ href: "/dashboard/admin/sellers", label: "Sellers" },
  { href: "/dashboard/admin/listings", label: "Listings" },{ href: "/dashboard/admin/categories", label: "Categories" },{ href: "/dashboard/admin/orders", label: "Orders" },
  { href: "/dashboard/admin/transactions", label: "Transactions" },{ href: "/dashboard/admin/reviews", label: "Reviews" },
];

export default function AdminTransactionsPage() {
  useRequireAuth(["admin"]);
  const [items, setItems] = useState<any[]>([]);
  useEffect(() => { api.get("/payments/admin/all").then(r => setItems(r.data.data || [])).catch(() => {}); }, []);
  return (
    <DashboardShell title="Transactions" nav={nav}>
      <div className="card-soft overflow-x-auto">
        <table className="table table-sm">
          <thead><tr><th>Transaction</th><th>Order</th><th>Buyer</th><th>Seller</th><th>Amount</th><th>Method</th><th>Status</th></tr></thead>
          <tbody>
            {items.map(p => (<tr key={p._id}><td className="font-mono text-xs">{p.transactionId}</td><td className="font-mono text-xs">{p.orderId?._id?.slice(-8)}</td><td>{p.orderId?.buyerId?.name}</td><td>{p.orderId?.sellerId?.name}</td><td>৳ {p.amount}</td><td className="uppercase">{p.method}</td><td className="capitalize">{p.status}</td></tr>))}
            {items.length === 0 && <tr><td colSpan={7} className="text-center text-neutral/50 py-8">No transactions found.</td></tr>}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
