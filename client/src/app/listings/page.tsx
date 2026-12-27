"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import api from "@/lib/api";
import { Category, Listing } from "@/types";
import ListingCard from "@/components/ui/ListingCard";

function BrowseListings() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [listings, setListings] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    category: searchParams.get("category") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    condition: searchParams.get("condition") || "",
    location: searchParams.get("location") || "",
    sort: searchParams.get("sort") || "newest",
    page: Number(searchParams.get("page") || "1"),
  });

  useEffect(() => { api.get("/categories").then(r => setCategories(r.data.data || [])).catch(() => {}); }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, String(v)); });
        params.set("limit", "12");
        const res = await api.get(`/listings?${params.toString()}`);
        setListings(res.data.data || []);
        setMeta(res.data.meta || { total: 0, page: 1, totalPages: 1 });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [filters]);

  const update = (patch: Partial<typeof filters>) => {
    const next = { ...filters, ...patch, page: patch.page ?? 1 };
    setFilters(next);
    const params = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => { if (v) params.set(k, String(v)); });
    router.replace(`/listings?${params.toString()}`);
  };

  return (
    <div className="container-shell py-10">
      <div className="mb-8">
        <p className="text-brand font-semibold mb-1">Marketplace</p>
        <h1 className="text-3xl md:text-4xl font-bold">Browse Listings</h1>
        <p className="text-neutral/60 mt-2">Find pre-owned products from verified community sellers.</p>
      </div>

      <div className="card-soft p-4 mb-8 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <input className="input input-bordered input-sm" placeholder="Search title/description" value={filters.search} onChange={(e) => update({ search: e.target.value })} />
        <select className="select select-bordered select-sm" value={filters.category} onChange={(e) => update({ category: e.target.value })}>
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <select className="select select-bordered select-sm" value={filters.condition} onChange={(e) => update({ condition: e.target.value })}>
          <option value="">Any Condition</option>
          <option value="new">New</option>
          <option value="like-new">Like New</option>
          <option value="used">Used</option>
          <option value="refurbished">Refurbished</option>
        </select>
        <input className="input input-bordered input-sm" placeholder="Location" value={filters.location} onChange={(e) => update({ location: e.target.value })} />
        <div className="flex gap-2">
          <input className="input input-bordered input-sm w-full" placeholder="Min ৳" type="number" value={filters.minPrice} onChange={(e) => update({ minPrice: e.target.value })} />
          <input className="input input-bordered input-sm w-full" placeholder="Max ৳" type="number" value={filters.maxPrice} onChange={(e) => update({ maxPrice: e.target.value })} />
        </div>
        <select className="select select-bordered select-sm" value={filters.sort} onChange={(e) => update({ sort: e.target.value })}>
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="popular">Most Popular</option>
        </select>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="card-soft h-80 animate-pulse bg-base-200" />)}
        </div>
      ) : listings.length === 0 ? (
        <div className="card-soft p-12 text-center">
          <h3 className="text-xl font-semibold">No listings found</h3>
          <p className="text-neutral/60 mt-2">Try adjusting your search or filters.</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-neutral/60 mb-4">{meta.total} listings found</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {listings.map((l) => <ListingCard key={l._id} listing={l} />)}
          </div>
          <div className="flex justify-center items-center gap-2 mt-10">
            <button className="btn btn-sm" disabled={filters.page <= 1} onClick={() => update({ page: filters.page - 1 })}>Previous</button>
            <span className="text-sm text-neutral/70">Page {meta.page} of {meta.totalPages || 1}</span>
            <button className="btn btn-sm" disabled={filters.page >= (meta.totalPages || 1)} onClick={() => update({ page: filters.page + 1 })}>Next</button>
          </div>
        </>
      )}
    </div>
  );
}

export default function ListingsPage() {
  return <Suspense fallback={<div className="container-shell py-20 text-center"><span className="loading loading-spinner loading-lg text-brand" /></div>}><BrowseListings /></Suspense>;
}
