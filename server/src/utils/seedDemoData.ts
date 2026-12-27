import mongoose from "mongoose";
import { env } from "../config/env";
import { Category } from "../modules/categories/category.model";

const categories = [
  { name: "Electronics", description: "Phones, laptops, gadgets and accessories", image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800&q=80" },
  { name: "Furniture", description: "Home and office furniture", image: "https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800&q=80" },
  { name: "Vehicles", description: "Cars, bikes and parts", image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&q=80" },
  { name: "Books", description: "Books, textbooks and magazines", image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800&q=80" },
  { name: "Fashion", description: "Clothing, shoes and accessories", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&q=80" },
  { name: "Home Appliances", description: "Appliances for everyday home use", image: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800&q=80" },
];

const run = async () => {
  await mongoose.connect(env.mongoUri);
  for (const c of categories) {
    await Category.updateOne({ name: c.name }, { $setOnInsert: c }, { upsert: true });
  }
  console.log("Demo categories seeded");
  process.exit(0);
};

run().catch((e) => { console.error(e); process.exit(1); });
