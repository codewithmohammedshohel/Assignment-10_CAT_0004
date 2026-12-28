import bcrypt from "bcryptjs";
import { User } from "../modules/users/user.model";

export const ensureAdmin = async () => {
  const email = (process.env.ADMIN_EMAIL || "mohammedshohel.info@gmail.com").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "Admin@123";
  const name = process.env.ADMIN_NAME || "Bechedaw Admin";

  const existing = await User.findOne({ email }).select("+password");
  if (existing) {
    // Ensure role is admin and password matches desired default when using env-less bootstrap
    existing.role = "admin";
    if (!process.env.ADMIN_PASSWORD) {
      existing.password = await bcrypt.hash(password, 10);
    }
    await existing.save();
    console.log(`✅ Admin ensured: ${email}`);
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
