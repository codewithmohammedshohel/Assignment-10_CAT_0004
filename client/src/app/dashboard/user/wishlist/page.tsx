"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardShell from "@/components/layout/DashboardShell";
import { useRequireAuth } from "@/lib/useRequireAuth";
import api from "@/lib/api";

const nav = [
  { href: "/dashboard/user", label: "Overview" },
  { href: "/dashboard/user/orders", label: "My Orders" },
  { href: "/dashboard/user/wishlist", label: "Wishlist" },
  { href: "/dashboard/user/reviews", label: "My Reviews" },
  { href: "/dashboard/user/become-seller", label: "Become a Seller" },
  { href: "/dashboard/user/profile", label: "Profile" },
];

export default function WishlistPage() {
  useRequireAuth(["user"]);
  const [items, setItems] = useState<any[]>([]);
  useEffect(() => { api.get("/users/me/wishlist").then(r => setItems(r.data.data || [])).catch(() => {}); }, []);
  return (
    <DashboardShell title="My Wishlist" nav={nav}>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.length === 0 && <div className="card-soft p-8 text-neutral/50">No saved listings yet.</div>}
        {items.map((l: any) => (
          <Link key={l._id} href={`/listings/${l._id}`} className="card-soft overflow-hidden hover:shadow-md transition">
            <img src={l.images?.[0] || "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=800&q=80"} alt={l.title} className="w-full h-44 object-cover" />
            <div className="p-4">
              <p className="font-semibold line-clamp-1">{l.title}</p>
              <p className="text-brand font-bold mt-1">৳ {l.price?.toLocaleString?.() || l.price}</p>
            </div>
          </Link>
        ))}
      </div>
    </DashboardShell>
  );
}
