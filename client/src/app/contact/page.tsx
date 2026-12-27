"use client";
import toast from "react-hot-toast";

export default function ContactPage() {
  return (
    <div className="container-shell py-12 max-w-4xl">
      <p className="text-brand font-semibold mb-1">Contact</p>
      <h1 className="text-4xl font-bold mb-2">Get in touch</h1>
      <p className="text-neutral/60 mb-8">Have a question about buying, selling, or your account? We&apos;re here to help.</p>
      <div className="grid md:grid-cols-2 gap-8">
        <form className="card-soft p-6 space-y-4" onSubmit={(e) => { e.preventDefault(); toast.success("Message sent (demo). We'll get back to you soon."); (e.target as HTMLFormElement).reset(); }}>
          <div><label className="label"><span className="label-text">Name</span></label><input required className="input input-bordered w-full" /></div>
          <div><label className="label"><span className="label-text">Email</span></label><input type="email" required className="input input-bordered w-full" /></div>
          <div><label className="label"><span className="label-text">Message</span></label><textarea required className="textarea textarea-bordered w-full h-32" /></div>
          <button className="btn btn-brand">Send Message</button>
        </form>
        <div className="card-soft p-6 bg-base-200/50">
          <h2 className="font-semibold text-xl mb-4">Contact Information</h2>
          <div className="space-y-3 text-neutral/75">
            <p><span className="font-medium text-neutral">Address:</span> Dhaka, Bangladesh</p>
            <p><span className="font-medium text-neutral">Phone:</span> +880 1700-000000</p>
            <p><span className="font-medium text-neutral">Email:</span> support@bechedaw.com</p>
            <p><span className="font-medium text-neutral">Hours:</span> Sat - Thu, 9:00 AM - 6:00 PM</p>
          </div>
          <div className="mt-6 p-4 rounded-xl bg-brand/5 border border-brand/10 text-sm text-neutral/70">
            For order or payment issues, include your Order ID so we can help faster.
          </div>
        </div>
      </div>
    </div>
  );
}
