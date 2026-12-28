"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import api from "@/lib/api";
import { Category, Listing } from "@/types";
import ListingCard from "@/components/ui/ListingCard";

type Filters = {
  search: string;
  category: string;
  minPrice: string;
  maxPrice: string;
  condition: string;
  location: string;
  sort: string;
  page: number;
};

const fromParams = (params: URLSearchParams): Filters => ({
  search: params.get("search") || "",
  category: params.get("category") || "",
  minPrice: params.get("minPrice") || "",
  maxPrice: params.get("maxPrice") || "",
  condition: params.get("condition") || "",
  location: params.get("location") || "",
  sort: params.get("sort") || "newest",
  page: Number(params.get("page") || "1") || 1,
});

const toParams = (filters: Filters) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, String(v)); });
  return params;
};

function BrowseListings() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [listings, setListings] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filters, setFilters] = useState<Filters>(() => fromParams(new URLSearchParams(searchParams.toString())));
  const [draft, setDraft] = useState({
    search: filters.search,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    location: filters.location,
  });
  const syncingFromUrl = useRef(false);
  const appliedKey = useRef(toParams(filters).toString());

  // Keep state in sync with URL changes (navbar search, category links, browser back/forward)
  useEffect(() => {
    const urlKey = new URLSearchParams(searchParams.toString()).toString();
    if (urlKey === appliedKey.current) return;
    const next = fromParams(new URLSearchParams(urlKey));
    appliedKey.current = urlKey;
    syncingFromUrl.current = true;
    setFilters(next);
    setDraft({ search: next.search, minPrice: next.minPrice, maxPrice: next.maxPrice, location: next.location });
  }, [searchParams]);

  // Debounce typed text/number inputs before querying the backend
  useEffect(() => {
    if (syncingFromUrl.current) {
      syncingFromUrl.current = false;
      return;
    }
    const timer = setTimeout(() => {
      setFilters((prev) => {
        if (
          prev.search === draft.search &&
          prev.minPrice === draft.minPrice &&
          prev.maxPrice === draft.maxPrice &&
          prev.location === draft.location
        ) return prev;
        return { ...prev, ...draft, page: 1 };
      });
    }, 350);
    return () => clearTimeout(timer);
  }, [draft]);

  useEffect(() => { api.get("/categories").then((r) => setCategories(r.data.data || [])).catch(() => {}); }, []);

  // Reflect applied filters in the URL without triggering a redundant URL->state sync
  useEffect(() => {
    const paramsKey = toParams(filters).toString();
    appliedKey.current = paramsKey;
    if (paramsKey !== new URLSearchParams(searchParams.toString()).toString()) {
      router.replace(`/listings?${paramsKey}`, { scroll: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const params = toParams(filters);
        params.set("limit", "12");
        const res = await api.get(`/listings?${params.toString()}`);
        if (!active) return;
        setListings(res.data.data || []);
        setMeta(res.data.meta || { total: 0, page: 1, totalPages: 1 });
      } catch {
        if (active) setError("Failed to load listings. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [filters]);

  const update = (patch: Partial<Filters>) => {
    setFilters((prev) => ({ ...prev, ...patch, page: patch.page ?? 1 }));
    if ("search" in patch || "minPrice" in patch || "maxPrice" in patch || "location" in patch) {
      setDraft((prev) => ({ ...prev, ...patch }));
    }
  };

  return (
    <div className="container-shell py-10">
      <div className="mb-8">
        <p className="text-brand font-semibold mb-1">Marketplace</p>
        <h1 className="text-3xl md:text-4xl font-bold">Browse Listings</h1>
        <p className="text-neutral/60 mt-2">Find pre-owned products from verified community sellers.</p>
      </div>

      <div className="card-soft p-4 mb-8 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <input className="input input-bordered input-sm" placeholder="Search title/description" value={draft.search} onChange={(e) => setDraft((d) => ({ ...d, search: e.target.value }))} />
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
        <input className="input input-bordered input-sm" placeholder="Location" value={draft.location} onChange={(e) => setDraft((d) => ({ ...d, location: e.target.value }))} />
        <div className="flex gap-2">
          <input className="input input-bordered input-sm w-full" placeholder="Min ৳" type="number" min="0" value={draft.minPrice} onChange={(e) => setDraft((d) => ({ ...d, minPrice: e.target.value }))} />
          <input className="input input-bordered input-sm w-full" placeholder="Max ৳" type="number" min="0" value={draft.maxPrice} onChange={(e) => setDraft((d) => ({ ...d, maxPrice: e.target.value }))} />
        </div>
        <select className="select select-bordered select-sm" value={filters.sort} onChange={(e) => update({ sort: e.target.value })}>
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="popular">Most Popular</option>
        </select>
      </div>

      {error ? (
        <div className="alert alert-error">{error}</div>
      ) : loading ? (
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
