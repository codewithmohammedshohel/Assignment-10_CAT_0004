"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "@/lib/api";
import { useAuth } from "@/components/providers/AuthProvider";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/auth/login", form);
      const { token, user } = res.data.data;
      login(token, user);
      toast.success("Welcome back!");
      const dest = user.role === "admin" ? "/dashboard/admin" : user.role === "seller" ? "/dashboard/seller" : "/dashboard/user";
      router.push(dest);
    } catch (err) {
      toast.error(getErrorMessage(err, "Login failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-shell py-16 flex justify-center">
      <div className="w-full max-w-md card-soft p-8">
        <h1 className="text-3xl font-bold text-neutral">Welcome back</h1>
        <p className="text-neutral/60 mt-2">Log in to manage your listings, orders, and messages.</p>
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label className="label"><span className="label-text">Email</span></label>
            <input type="email" required className="input input-bordered w-full" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
          </div>
          <div>
            <label className="label"><span className="label-text">Password</span></label>
            <input type="password" required className="input input-bordered w-full" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Your password" />
          </div>
          <button className="btn btn-brand w-full" disabled={loading}>{loading ? <span className="loading loading-spinner loading-sm" /> : "Login"}</button>
        </form>
        <p className="text-sm text-neutral/60 mt-5 text-center">
          New to Bechedaw? <Link href="/register" className="text-brand font-medium hover:underline">Create an account</Link>
        </p>
      </div>
    </div>
  );
}
