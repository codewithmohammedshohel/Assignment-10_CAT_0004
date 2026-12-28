"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "@/lib/api";
import { useRequireAuth } from "@/lib/useRequireAuth";

export default function BecomeSellerPage() {
  const { user, loading } = useRequireAuth();
  const router = useRouter();
  const [form, setForm] = useState({ businessName: "", businessDescription: "", nidOrDocument: "" });
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/seller-applications", form);
      toast.success("Seller application submitted. Await admin approval.");
      router.push("/dashboard/user");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to submit application"));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="container-shell py-20 text-center"><span className="loading loading-spinner loading-lg text-brand" /></div>;
  if (user?.role === "seller" && user.sellerStatus === "approved") {
    return <div className="container-shell py-20 text-center"><h1 className="text-2xl font-bold">You are already an approved seller.</h1></div>;
  }
  if (user?.role === "seller" && user.sellerStatus === "pending") {
    router.replace("/dashboard/user/become-seller");
    return <div className="container-shell py-20 text-center"><span className="loading loading-spinner loading-lg text-brand" /></div>;
  }

  return (
    <div className="container-shell py-12 max-w-2xl">
      <h1 className="text-3xl font-bold">Become a Seller</h1>
      <p className="text-neutral/60 mt-2 mb-6">Apply to sell on Bechedaw.com. Admin will review your application.</p>
      <form onSubmit={submit} className="card-soft p-6 space-y-4">
        <div>
          <label className="label"><span className="label-text">Business / Seller Name *</span></label>
          <input required className="input input-bordered w-full" value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} />
        </div>
        <div>
          <label className="label"><span className="label-text">Business Description *</span></label>
          <textarea required className="textarea textarea-bordered w-full h-28" value={form.businessDescription} onChange={(e) => setForm({ ...form, businessDescription: e.target.value })} />
        </div>
        <div>
          <label className="label"><span className="label-text">NID / Document (URL or reference)</span></label>
          <input className="input input-bordered w-full" value={form.nidOrDocument} onChange={(e) => setForm({ ...form, nidOrDocument: e.target.value })} placeholder="Document link or ID number" />
        </div>
        <button className="btn btn-brand" disabled={submitting}>{submitting ? "Submitting..." : "Submit Application"}</button>
      </form>
    </div>
  );
}
