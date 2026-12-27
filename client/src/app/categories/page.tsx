"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import { Category } from "@/types";

const fallback = [
  { name: "Electronics", image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800&q=80", description: "Phones, laptops, gadgets" },
  { name: "Furniture", image: "https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800&q=80", description: "Home & office furniture" },
  { name: "Vehicles", image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&q=80", description: "Cars, bikes and parts" },
  { name: "Books", image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800&q=80", description: "Books and textbooks" },
  { name: "Fashion", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&q=80", description: "Clothing and accessories" },
  { name: "Home Appliances", image: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800&q=80", description: "Everyday home appliances" },
];

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  useEffect(() => { api.get("/categories").then(r => setCategories(r.data.data || [])).catch(() => {}); }, []);
  const list = categories.length ? categories : fallback as any[];

  return (
    <div className="container-shell py-10">
      <p className="text-brand font-semibold mb-1">Explore</p>
      <h1 className="text-3xl md:text-4xl font-bold">Categories</h1>
      <p className="text-neutral/60 mt-2 mb-8">Browse pre-owned goods by category.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {list.map((c: any, i) => (
          <Link key={c._id || c.name} href={`/listings?category=${c._id || ""}`} className="group card-soft overflow-hidden hover:shadow-md transition">
            <div className="aspect-[16/9] overflow-hidden bg-base-200">
              <img src={c.image || fallback[i % fallback.length].image} alt={c.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            </div>
            <div className="p-5">
              <h3 className="font-semibold text-lg">{c.name}</h3>
              <p className="text-sm text-neutral/60 mt-1">{c.description || "Find great pre-owned deals."}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
