import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { env } from "../config/env";
import { User } from "../modules/users/user.model";

const seed = async () => {
  await mongoose.connect(env.mongoUri);
  const adminEmail = "admin@bechedaw.com";
  const existing = await User.findOne({ email: adminEmail });
  if (existing) {
    console.log("Admin already exists");
    process.exit(0);
  }
  const password = await bcrypt.hash("Admin@123", 10);
  await User.create({
    name: "Bechedaw Admin",
    email: adminEmail,
    password,
    role: "admin",
    profileImage: "https://i.ibb.co/4pDNDk1/avatar.png",
  });
  console.log("Admin seeded: admin@bechedaw.com / Admin@123");
  process.exit(0);
};

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
