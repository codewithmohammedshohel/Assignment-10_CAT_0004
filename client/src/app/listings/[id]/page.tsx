"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { MapPin, Tag, Eye, ShieldCheck, Heart, Star } from "lucide-react";
import api, { getErrorMessage } from "@/lib/api";
import { Listing } from "@/types";
import { useAuth } from "@/components/providers/AuthProvider";

export default function ListingDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [listing, setListing] = useState<Listing | null>(null);
  const [sellerReviews, setSellerReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/listings/${id}`);
        setListing(res.data.data);
        if (res.data.data?.sellerId?._id) {
          api.get(`/reviews/seller/${res.data.data.sellerId._id}`)
            .then((r) => setSellerReviews(r.data.data || []))
            .catch(() => {});
        }
      } catch {
        toast.error("Failed to load listing");
      } finally {
        setLoading(false);
      }
    };
    if (id) load();
  }, [id]);

  const buyNow = async () => {
    if (!user) return router.push("/login");
    if (!listing) return;
    setBuying(true);
    try {
      const res = await api.post("/orders", { listingId: listing._id, shippingAddress: user.address || "To be confirmed" });
      const order = res.data.data;
      toast.success("Order created. Proceed to payment.");
      router.push(`/checkout/${order._id}`);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not create order"));
    } finally {
      setBuying(false);
    }
  };

  const saveWishlist = async () => {
    if (!user) return router.push("/login");
    if (!listing) return;
    try {
      const res = await api.post(`/users/me/wishlist/${listing._id}`);
      toast.success(res.data.message || "Wishlist updated");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update wishlist"));
    }
  };

  if (loading) return <div className="container-shell py-20 text-center"><span className="loading loading-spinner loading-lg text-brand" /></div>;
  if (!listing) return <div className="container-shell py-20 text-center"><h1 className="text-2xl font-bold">Listing not found</h1></div>;

  const category = typeof listing.categoryId === "object" ? listing.categoryId?.name : "Category";
  const seller = typeof listing.sellerId === "object" ? listing.sellerId : null;

  return (
    <div className="container-shell py-10">
      <div className="grid lg:grid-cols-2 gap-10">
        <div>
          <div className="rounded-2xl overflow-hidden border border-base-300 bg-base-200 aspect-[4/3]">
            <img src={listing.images?.[0] || "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=1200&q=80"} alt={listing.title} className="w-full h-full object-cover" />
          </div>
          {listing.images?.length > 1 && (
            <div className="grid grid-cols-4 gap-3 mt-3">
              {listing.images.slice(0, 4).map((img, i) => (
                <img key={i} src={img} alt="" className="rounded-xl border border-base-300 aspect-square object-cover" />
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex gap-2 mb-3">
            <span className="badge badge-outline capitalize">{listing.condition}</span>
            <span className={`badge ${listing.status === "approved" || listing.status === "active" ? "badge-success" : "badge-warning"} capitalize`}>{listing.status}</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-neutral">{listing.title}</h1>
          <p className="text-3xl font-extrabold text-brand mt-3">৳ {listing.price.toLocaleString()}</p>
          <p className="text-neutral/70 mt-5 leading-7 whitespace-pre-wrap">{listing.description}</p>

          <div className="grid grid-cols-2 gap-4 mt-6 text-sm">
            <div className="card-soft p-4"><p className="text-neutral/50 flex items-center gap-1"><Tag size={14} /> Category</p><p className="font-medium mt-1">{category}</p></div>
            <div className="card-soft p-4"><p className="text-neutral/50 flex items-center gap-1"><MapPin size={14} /> Location</p><p className="font-medium mt-1">{listing.location}</p></div>
            <div className="card-soft p-4"><p className="text-neutral/50 flex items-center gap-1"><Eye size={14} /> Views</p><p className="font-medium mt-1">{listing.views}</p></div>
            <div className="card-soft p-4"><p className="text-neutral/50 flex items-center gap-1"><ShieldCheck size={14} /> Seller</p><p className="font-medium mt-1">{seller?.businessName || seller?.name || "Verified Seller"}</p></div>
          </div>

          <div className="mt-8 flex gap-3">
            <button onClick={buyNow} className="btn btn-brand flex-1" disabled={buying || listing.status === "sold"}>
              {buying ? <span className="loading loading-spinner loading-sm" /> : listing.status === "sold" ? "Sold" : "Buy Now"}
            </button>
            <button onClick={saveWishlist} className="btn btn-outline"><Heart size={16} /> Save</button>
            <button onClick={() => router.push("/listings")} className="btn btn-outline">Back</button>
          </div>
          <p className="text-xs text-neutral/50 mt-3">Secure payment via Stripe/SSLCommerz. Amount is verified server-side.</p>

          {sellerReviews.length > 0 && (
            <div className="card-soft p-5 mt-8">
              <div className="flex items-center gap-2 mb-3">
                <Star size={18} className="text-amber-400" fill="currentColor" />
                <h2 className="font-semibold">Seller Trust & Reviews</h2>
                <span className="text-sm text-neutral/60">
                  {(sellerReviews.reduce((sum, r) => sum + r.rating, 0) / sellerReviews.length).toFixed(1)} / 5 ({sellerReviews.length})
                </span>
              </div>
              <div className="space-y-3">
                {sellerReviews.slice(0, 3).map((r) => (
                  <div key={r._id} className="border-t border-base-200 pt-3 text-sm">
                    <div className="flex gap-1 text-amber-400">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={13} fill="currentColor" />)}</div>
                    <p className="text-neutral/75 mt-1">“{r.comment}”</p>
                    <p className="text-xs text-neutral/50 mt-1">— {r.reviewerId?.name || "Verified Buyer"}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
