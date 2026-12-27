"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "@/lib/api";
import { useAuth } from "@/components/providers/AuthProvider";

function RegisterForm() {
  const router = useRouter();
  const search = useSearchParams();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "", email: "", password: "", profileImage: "", phone: "", address: "",
    intent: search.get("intent") === "sell" ? "sell" : "buy",
  });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/auth/register", form);
      const { token, user } = res.data.data;
      login(token, user);
      toast.success(res.data.message || "Account created!");
      const dest = user.role === "seller" ? "/dashboard/seller" : "/dashboard/user";
      router.push(dest);
    } catch (err) {
      toast.error(getErrorMessage(err, "Registration failed"));
    } finally {
      setLoading(false);
    }
  };

  const set = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  return (
    <div className="container-shell py-16 flex justify-center">
      <div className="w-full max-w-2xl card-soft p-8">
        <h1 className="text-3xl font-bold text-neutral">Create your account</h1>
        <p className="text-neutral/60 mt-2">Join Bechedaw to buy safely or start selling pre-owned goods.</p>

        <div className="grid grid-cols-2 gap-3 mt-6">
          <button type="button" onClick={() => set("intent", "buy")} className={`p-4 rounded-xl border text-left ${form.intent === "buy" ? "border-brand bg-brand/5" : "border-base-300"}`}>
            <p className="font-semibold">I want to Buy</p>
            <p className="text-xs text-neutral/60 mt-1">Browse and purchase pre-owned products.</p>
          </button>
          <button type="button" onClick={() => set("intent", "sell")} className={`p-4 rounded-xl border text-left ${form.intent === "sell" ? "border-brand bg-brand/5" : "border-base-300"}`}>
            <p className="font-semibold">I want to Sell</p>
            <p className="text-xs text-neutral/60 mt-1">List items after admin approval.</p>
          </button>
        </div>

        <form onSubmit={onSubmit} className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="label"><span className="label-text">Full Name *</span></label>
            <input required className="input input-bordered w-full" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Your full name" />
          </div>
          <div>
            <label className="label"><span className="label-text">Email *</span></label>
            <input type="email" required className="input input-bordered w-full" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" />
          </div>
          <div>
            <label className="label"><span className="label-text">Password *</span></label>
            <input type="password" required className="input input-bordered w-full" value={form.password} onChange={(e) => set("password", e.target.value)} placeholder="Min 6 chars, upper & lower case" />
          </div>
          <div>
            <label className="label"><span className="label-text">Profile Image URL</span></label>
            <input className="input input-bordered w-full" value={form.profileImage} onChange={(e) => set("profileImage", e.target.value)} placeholder="https://..." />
          </div>
          <div>
            <label className="label"><span className="label-text">Phone</span></label>
            <input className="input input-bordered w-full" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+880..." />
          </div>
          <div className="md:col-span-2">
            <label className="label"><span className="label-text">Address</span></label>
            <input className="input input-bordered w-full" value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="City, area" />
          </div>
          {form.intent === "sell" && (
            <div className="md:col-span-2 bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
              Seller accounts require admin approval before you can create listings. You can still log in and browse while pending.
            </div>
          )}
          <div className="md:col-span-2">
            <button className="btn btn-brand w-full" disabled={loading}>{loading ? <span className="loading loading-spinner loading-sm" /> : "Create Account"}</button>
          </div>
        </form>
        <p className="text-sm text-neutral/60 mt-5 text-center">
          Already have an account? <Link href="/login" className="text-brand font-medium hover:underline">Login</Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return <Suspense fallback={<div className="container-shell py-16 text-center"><span className="loading loading-spinner loading-lg text-brand" /></div>}><RegisterForm /></Suspense>;
}
