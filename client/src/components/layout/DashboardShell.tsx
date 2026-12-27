"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";
import { useAuth } from "../providers/AuthProvider";
import { LogOut, Menu } from "lucide-react";

type NavItem = { href: string; label: string };

export default function DashboardShell({ title, nav, children }: { title: string; nav: NavItem[]; children: ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <div className="container-shell py-6">
      <div className="drawer lg:drawer-open gap-6">
        <input id="dash-drawer" type="checkbox" className="drawer-toggle" />
        <div className="drawer-content">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-sm text-neutral/50">Dashboard</p>
              <h1 className="text-2xl md:text-3xl font-bold">{title}</h1>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium">{user?.name}</p>
                <p className="text-xs text-neutral/50 capitalize">{user?.role}{user?.sellerStatus ? ` (${user.sellerStatus})` : ""}</p>
              </div>
              <label htmlFor="dash-drawer" className="btn btn-ghost btn-sm lg:hidden"><Menu size={18} /></label>
            </div>
          </div>
          {children}
        </div>
        <div className="drawer-side z-40">
          <label htmlFor="dash-drawer" aria-label="close sidebar" className="drawer-overlay"></label>
          <aside className="bg-white border border-base-300 rounded-2xl w-72 min-h-full lg:min-h-[70vh] p-4">
            <div className="px-2 py-3 mb-3 border-b border-base-200">
              <p className="font-bold text-brand">Bechedaw.com</p>
              <p className="text-xs text-neutral/50">Control panel</p>
            </div>
            <ul className="menu gap-1">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={pathname === item.href ? "active bg-brand/10 text-brand font-medium" : ""}>{item.label}</Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 pt-4 border-t border-base-200">
              <button onClick={() => { logout(); window.location.href = "/"; }} className="btn btn-ghost btn-sm w-full justify-start text-error"><LogOut size={16} /> Logout</button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
