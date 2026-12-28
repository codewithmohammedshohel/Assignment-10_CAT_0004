"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, BadgeCheck, CreditCard, Star, Bot, Search, Package, CheckCircle2, Sparkles } from "lucide-react";
import api from "@/lib/api";
import { Listing, Category } from "@/types";
import ListingCard from "@/components/ui/ListingCard";

const steps = [
  { icon: <Package className="text-brand" />, title: "Create your account", desc: "Register as a buyer or seller in minutes." },
  { icon: <Search className="text-brand" />, title: "List or browse", desc: "Post your pre-owned items or find great deals nearby." },
  { icon: <CreditCard className="text-brand" />, title: "Pay securely", desc: "Complete transactions through trusted payment gateways." },
  { icon: <CheckCircle2 className="text-brand" />, title: "Receive & review", desc: "Get your product and leave a review to build trust." },
];

const benefits = [
  { icon: <BadgeCheck size={28} />, title: "Verified Sellers", desc: "Every seller is reviewed and approved by admins before listing." },
  { icon: <ShieldCheck size={28} />, title: "Moderated Listings", desc: "Listings go through approval to keep the marketplace safe and clean." },
  { icon: <CreditCard size={28} />, title: "Secure Payments", desc: "Pay online with confidence through integrated payment gateways." },
  { icon: <Star size={28} />, title: "Community Reviews", desc: "Real ratings and reviews help you buy from trusted people." },
  { icon: <Bot size={28} />, title: "AI Shopping Assistant", desc: "Bechedaw Assistant helps you find the right product faster." },
];

const testimonials = [
  { name: "Nusrat Jahan", role: "Buyer", text: "I found a great used laptop within my budget in minutes. The filters and AI assistant made it so easy.", avatar: "https://i.pravatar.cc/100?img=47" },
  { name: "Tanvir Ahmed", role: "Seller", text: "Listing my old furniture was simple. The approval process makes buyers trust my products more.", avatar: "https://i.pravatar.cc/100?img=12" },
  { name: "Maliha Rahman", role: "Buyer", text: "Loved the clean design and secure payment. It feels much safer than random social media groups.", avatar: "https://i.pravatar.cc/100?img=32" },
];

const fallbackCategories = [
  { name: "Electronics", image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800&q=80" },
  { name: "Furniture", image: "https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800&q=80" },
  { name: "Vehicles", image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&q=80" },
  { name: "Books", image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800&q=80" },
  { name: "Fashion", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&q=80" },
  { name: "Home Appliances", image: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800&q=80" },
];

export default function HomePage() {
  const [featured, setFeatured] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [lRes, cRes, rRes] = await Promise.all([
          api.get("/listings?featured=true&limit=8&sort=newest"),
          api.get("/categories"),
          api.get("/reviews/featured").catch(() => ({ data: { data: [] } })),
        ]);
        const featuredItems = lRes.data.data || [];
        const fallback = featuredItems.length
          ? featuredItems
          : (await api.get("/listings?limit=8&sort=newest")).data.data || [];
        setFeatured(fallback);
        setCategories(cRes.data.data || []);
        setReviews(rRes.data?.data || []);
      } catch {
        // keep empty state
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-[#F3FAF8] via-base-100 to-amber-50/60 border-b border-base-300">
        <div className="container-shell py-16 md:py-24 grid lg:grid-cols-2 gap-10 items-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="inline-flex items-center gap-2 bg-brand/10 text-brand px-3 py-1 rounded-full text-sm font-medium mb-5">
              <Sparkles size={14} /> A safer way to buy & sell pre-owned
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight text-neutral">
              Give great products a <span className="text-brand">second life.</span>
            </h1>
            <p className="mt-5 text-lg text-neutral/70 max-w-xl">
              Bechedaw.com connects your community to buy and sell pre-owned goods with verified sellers, moderated listings, and secure payments.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register?intent=sell" className="btn btn-brand">Start Selling <ArrowRight size={16} /></Link>
              <Link href="/listings" className="btn btn-outline border-brand text-brand hover:bg-brand hover:text-white hover:border-brand">Explore Listings</Link>
            </div>
            <div className="mt-8 flex gap-8 text-sm">
              <div><p className="text-2xl font-bold text-brand">Verified</p><p className="text-neutral/60">Seller system</p></div>
              <div><p className="text-2xl font-bold text-brand">Secure</p><p className="text-neutral/60">Online payments</p></div>
              <div><p className="text-2xl font-bold text-brand">Trusted</p><p className="text-neutral/60">Community reviews</p></div>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }} className="relative">
            <div className="rounded-3xl overflow-hidden shadow-xl border border-base-300">
              <img src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&q=80" alt="People exchanging goods in a friendly marketplace" className="w-full h-[420px] object-cover" />
            </div>
            <div className="absolute -bottom-5 -left-3 bg-white rounded-2xl shadow-lg border border-base-300 p-4 hidden md:block">
              <p className="text-sm font-semibold text-neutral">🛡️ Admin-moderated marketplace</p>
              <p className="text-xs text-neutral/60">Safe for buyers & sellers</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Listings */}
      <section className="section-pad">
        <div className="container-shell">
          <div className="flex items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-brand font-semibold mb-2">Fresh finds</p>
              <h2 className="text-3xl md:text-4xl font-bold text-neutral">Featured Listings</h2>
              <p className="text-neutral/65 mt-2">Quality pre-owned products from verified community sellers.</p>
            </div>
            <Link href="/listings" className="hidden sm:inline-flex btn btn-ghost text-brand">View all <ArrowRight size={16} /></Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="card-soft overflow-hidden animate-pulse">
                  <div className="aspect-[4/3] bg-base-300" />
                  <div className="p-4 space-y-3"><div className="h-4 bg-base-300 rounded w-3/4" /><div className="h-3 bg-base-300 rounded w-full" /><div className="h-8 bg-base-300 rounded w-1/2" /></div>
                </div>
              ))}
            </div>
          ) : featured.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featured.slice(0, 8).map((l) => <ListingCard key={l._id} listing={l} />)}
            </div>
          ) : (
            <div className="card-soft p-10 text-center">
              <p className="text-lg font-semibold text-neutral">No listings yet</p>
              <p className="text-neutral/60 mt-2">Be the first to list a pre-owned product in your community.</p>
              <Link href="/register?intent=sell" className="btn btn-brand mt-4">Start Selling</Link>
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="section-pad bg-base-200/60">
        <div className="container-shell">
          <div className="text-center mb-12">
            <p className="text-brand font-semibold mb-2">Simple & safe</p>
            <h2 className="text-3xl md:text-4xl font-bold">How Bechedaw.com Works</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <motion.div key={s.title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} className="card-soft p-6">
                <div className="w-12 h-12 rounded-xl bg-brand/10 flex items-center justify-center mb-4">{s.icon}</div>
                <p className="text-xs font-bold text-brand mb-1">STEP {i + 1}</p>
                <h3 className="font-semibold text-lg mb-2">{s.title}</h3>
                <p className="text-sm text-neutral/65">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section-pad">
        <div className="container-shell">
          <div className="flex items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-brand font-semibold mb-2">Browse by category</p>
              <h2 className="text-3xl md:text-4xl font-bold">Popular Categories</h2>
            </div>
            <Link href="/categories" className="btn btn-ghost text-brand">All categories <ArrowRight size={16} /></Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {(categories.length ? categories.slice(0, 6) : fallbackCategories).map((c: any, i) => (
              <Link key={c._id || c.name} href={c._id ? `/categories/${c._id}` : "/categories"} className="group relative rounded-2xl overflow-hidden aspect-[4/5] border border-base-300 shadow-sm">
                <img src={c.image || fallbackCategories[i % fallbackCategories.length].image} alt={c.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-0 p-4">
                  <p className="text-white font-semibold">{c.name}</p>
                  <p className="text-white/75 text-xs">Explore →</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why choose */}
      <section className="section-pad bg-[#132A28] text-white">
        <div className="container-shell">
          <div className="text-center mb-12">
            <p className="text-amber-400 font-semibold mb-2">Why Bechedaw.com</p>
            <h2 className="text-3xl md:text-4xl font-bold">Built for trust, not chaos</h2>
            <p className="text-white/70 mt-3 max-w-2xl mx-auto">Everything informal buy-and-sell groups lack — verification, moderation, secure payments, and real accountability.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {benefits.map((b) => (
              <div key={b.title} className="bg-white/5 border border-white/10 rounded-2xl p-5 hover:bg-white/10 transition">
                <div className="text-amber-400 mb-3">{b.icon}</div>
                <h3 className="font-semibold mb-2">{b.title}</h3>
                <p className="text-sm text-white/70">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section-pad">
        <div className="container-shell">
          <div className="text-center mb-12">
            <p className="text-brand font-semibold mb-2">Community voices</p>
            <h2 className="text-3xl md:text-4xl font-bold">Trusted by buyers & sellers</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(reviews.length
              ? reviews.map((r) => ({
                  name: r.reviewerId?.name || "Verified Buyer",
                  role: `Buyer · ${r.listingId?.title || "Bechedaw"}`,
                  text: r.comment,
                  avatar: r.reviewerId?.profileImage || "https://i.pravatar.cc/100?img=47",
                  rating: r.rating,
                }))
              : testimonials
            ).map((t: any, idx) => (
              <div key={`${t.name}-${idx}`} className="card-soft p-6">
                <div className="flex gap-1 text-amber-400 mb-3">{Array.from({ length: t.rating || 5 }).map((_, i) => <Star key={i} size={16} fill="currentColor" />)}</div>
                <p className="text-neutral/75 text-sm leading-6">“{t.text}”</p>
                <div className="flex items-center gap-3 mt-5">
                  <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full object-cover" />
                  <div>
                    <p className="font-semibold text-sm">{t.name}</p>
                    <p className="text-xs text-neutral/55">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-20">
        <div className="container-shell">
          <div className="bg-brand rounded-3xl p-8 md:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold">Ready to turn unused items into value?</h2>
              <p className="text-white/80 mt-3 max-w-xl">Join Bechedaw.com today — list your pre-owned products or find your next great deal in a trusted community.</p>
            </div>
            <Link href="/register?intent=sell" className="btn bg-amber-400 text-[#132A28] border-amber-400 hover:bg-amber-300 btn-lg shrink-0">Start Selling</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
