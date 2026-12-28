"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { useAuth } from "../providers/AuthProvider";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const router = useRouter();
  const pathname = usePathname();

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    router.push(`/listings?search=${encodeURIComponent(q.trim())}`);
    setOpen(false);
  };

  const dashboardHref = user?.role === "admin" ? "/dashboard/admin" : user?.role === "seller" ? "/dashboard/seller" : "/dashboard/user";

  return (
    <header className="sticky top-0 z-50 bg-base-100/95 backdrop-blur border-b border-base-300">
      <div className="container-shell">
        <div className="flex items-center justify-between h-16 gap-4">
          <Link href="/" className="flex items-center gap-2 font-extrabold text-xl text-brand">
            <span className="w-9 h-9 rounded-xl bg-brand text-white flex items-center justify-center"><ShoppingBag size={18} /></span>
            <span>Bechedaw<span className="text-amber-500">.com</span></span>
          </Link>

          <nav className="hidden lg:flex items-center gap-5">
            {navLinks.map((l) => (
              <Link key={l.href} href={l.href} className={`text-sm font-medium hover:text-brand ${pathname === l.href ? "text-brand" : "text-neutral/80"}`}>
                {l.label}
              </Link>
            ))}
          </nav>

          <form onSubmit={onSearch} className="hidden md:flex items-center bg-base-200 rounded-full px-3 py-1.5 border border-base-300 min-w-[220px]">
            <Search size={16} className="text-neutral/50" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find products..." className="bg-transparent outline-none px-2 text-sm w-full" />
          </form>

          <div className="hidden md:flex items-center gap-2">
            {!user ? (
              <>
                <Link href="/login" className="btn btn-sm btn-ghost">Login</Link>
                <Link href="/register" className="btn btn-sm btn-brand">Register</Link>
              </>
            ) : (
              <div className="dropdown dropdown-end">
                <div tabIndex={0} role="button" className="flex items-center gap-2 cursor-pointer">
                  <div className="avatar placeholder">
                    <div className="bg-brand text-white rounded-full w-9">
                      {user.profileImage ? <img src={user.profileImage} alt={user.name} /> : <span>{user.name?.charAt(0)?.toUpperCase()}</span>}
                    </div>
                  </div>
                  <span className="text-sm font-medium max-w-[120px] truncate">{user.name}</span>
                </div>
                <ul tabIndex={0} className="dropdown-content menu bg-white rounded-box z-[1] w-56 p-2 shadow-lg border border-base-300 mt-2">
                  <li><Link href={dashboardHref}>Dashboard</Link></li>
                  {user.role !== "admin" && (
                    <>
                      {user.role === "seller" && <li><Link href="/dashboard/seller/listings">My Listings</Link></li>}
                      <li><Link href={user.role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders"}>My Orders</Link></li>
                      <li><Link href={dashboardHref + "/profile"}>Profile Settings</Link></li>
                    </>
                  )}
                  <li><button onClick={() => { logout(); router.push("/"); }}>Logout</button></li>
                </ul>
              </div>
            )}
          </div>

          <button className="lg:hidden btn btn-ghost btn-sm" onClick={() => setOpen(!open)} aria-label="Toggle menu">
            {open ? <X /> : <Menu />}
          </button>
        </div>

        {open && (
          <div className="lg:hidden pb-4 border-t border-base-200 pt-3 space-y-3">
            <form onSubmit={onSearch} className="flex items-center bg-base-200 rounded-full px-3 py-2 border border-base-300">
              <Search size={16} className="text-neutral/50" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find products..." className="bg-transparent outline-none px-2 text-sm w-full" />
            </form>
            <nav className="flex flex-col gap-2">
              {navLinks.map((l) => (
                <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className={`px-2 py-1.5 rounded-lg ${pathname === l.href ? "bg-brand/10 text-brand" : ""}`}>{l.label}</Link>
              ))}
            </nav>
            <div className="flex gap-2 pt-2">
              {!user ? (
                <>
                  <Link href="/login" className="btn btn-sm btn-outline flex-1" onClick={() => setOpen(false)}>Login</Link>
                  <Link href="/register" className="btn btn-sm btn-brand flex-1" onClick={() => setOpen(false)}>Register</Link>
                </>
              ) : (
                <Link href={dashboardHref} className="btn btn-sm btn-brand flex-1" onClick={() => setOpen(false)}>Dashboard</Link>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
