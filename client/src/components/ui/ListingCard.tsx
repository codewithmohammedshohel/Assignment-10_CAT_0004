import Link from "next/link";
import { MapPin, Eye, Tag } from "lucide-react";
import { Listing } from "@/types";

const conditionColors: Record<string, string> = {
  new: "badge-success",
  "like-new": "badge-info",
  used: "badge-warning",
  refurbished: "badge-secondary",
};

export default function ListingCard({ listing }: { listing: Listing }) {
  const categoryName = typeof listing.categoryId === "object" ? listing.categoryId?.name : "";
  return (
    <div className="card-soft overflow-hidden group hover:shadow-md transition-shadow h-full flex flex-col">
      <div className="relative aspect-[4/3] bg-base-200 overflow-hidden">
        <img
          src={listing.images?.[0] || "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=800&q=80"}
          alt={listing.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          <span className={`badge ${conditionColors[listing.condition] || "badge-ghost"} badge-sm capitalize`}>{listing.condition}</span>
          {listing.isFeatured && <span className="badge badge-accent badge-sm">Featured</span>}
        </div>
      </div>
      <div className="p-4 flex flex-col gap-2 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-neutral line-clamp-1">{listing.title}</h3>
          <p className="font-bold text-brand whitespace-nowrap">৳ {listing.price.toLocaleString()}</p>
        </div>
        <p className="text-sm text-neutral/65 line-clamp-2">{listing.description}</p>
        <div className="flex items-center justify-between text-xs text-neutral/60 mt-auto pt-2">
          <span className="flex items-center gap-1"><Tag size={13} />{categoryName || "Category"}</span>
          <span className="flex items-center gap-1"><MapPin size={13} />{listing.location}</span>
        </div>
        <div className="flex items-center justify-between mt-2">
          <span className="text-xs text-neutral/50 flex items-center gap-1"><Eye size={13} />{listing.views} views</span>
          <Link href={`/listings/${listing._id}`} className="btn btn-sm btn-outline border-brand text-brand hover:bg-brand hover:text-white hover:border-brand">
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}
