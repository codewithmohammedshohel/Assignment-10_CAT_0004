import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { env } from "../config/env";
import { User } from "../modules/users/user.model";

const seed = async () => {
  await mongoose.connect(env.mongoUri);
  const adminEmail = (process.env.ADMIN_EMAIL || "mohammedshohel.info@gmail.com").toLowerCase();
  const plainPassword = process.env.ADMIN_PASSWORD || "Admin@123";
  const existing = await User.findOne({ email: adminEmail });
  if (existing) {
    console.log("Admin already exists");
    process.exit(0);
  }
  const password = await bcrypt.hash(plainPassword, 10);
  await User.create({
    name: "Bechedaw Admin",
    email: adminEmail,
    password,
    role: "admin",
    profileImage: "https://i.ibb.co/4pDNDk1/avatar.png",
  });
  console.log(`Admin seeded: ${adminEmail}`);
  process.exit(0);
};

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
