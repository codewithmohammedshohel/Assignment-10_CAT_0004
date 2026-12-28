import bcrypt from "bcryptjs";
import { User } from "../modules/users/user.model";

export const ensureAdmin = async () => {
  const email = (process.env.ADMIN_EMAIL || "admin@bechedaw.com").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "Admin@123";
  const name = process.env.ADMIN_NAME || "Bechedaw Admin";

  const existing = await User.findOne({ email });
  if (existing) {
    // Ensure role is admin (idempotent fix)
    if (existing.role !== "admin") {
      existing.role = "admin";
      await existing.save();
      console.log(`✅ Existing user promoted to admin: ${email}`);
    }
    return;
  }

  const hashed = await bcrypt.hash(password, 10);
  await User.create({
    name,
    email,
    password: hashed,
    role: "admin",
    profileImage: "https://i.ibb.co/4pDNDk1/avatar.png",
  });
  console.log(`✅ Admin seeded: ${email}`);
};
