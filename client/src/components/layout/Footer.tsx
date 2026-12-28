"use client";
import Link from "next/link";
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone, ShoppingBag } from "lucide-react";

const XIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

export default function Footer() {
  return (
    <footer className="bg-[#132A28] text-white mt-16">
      <div className="container-shell section-pad pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-2 font-extrabold text-xl mb-4">
              <span className="w-9 h-9 rounded-xl bg-amber-400 text-[#132A28] flex items-center justify-center"><ShoppingBag size={18} /></span>
              <span>Bechedaw<span className="text-amber-400">.com</span></span>
            </div>
            <p className="text-white/75 text-sm leading-6">
              A trusted community marketplace for buying and selling pre-owned goods. Safe, local, and built for real people.
            </p>
            <div className="flex gap-3 mt-5">
              <a href="#" aria-label="Facebook" className="w-9 h-9 rounded-full bg-white/10 hover:bg-amber-400 hover:text-[#132A28] flex items-center justify-center transition"><Facebook size={16} /></a>
              <a href="#" aria-label="X" className="w-9 h-9 rounded-full bg-white/10 hover:bg-amber-400 hover:text-[#132A28] flex items-center justify-center transition"><XIcon size={15} /></a>
              <a href="#" aria-label="Instagram" className="w-9 h-9 rounded-full bg-white/10 hover:bg-amber-400 hover:text-[#132A28] flex items-center justify-center transition"><Instagram size={16} /></a>
              <a href="#" aria-label="LinkedIn" className="w-9 h-9 rounded-full bg-white/10 hover:bg-amber-400 hover:text-[#132A28] flex items-center justify-center transition"><Linkedin size={16} /></a>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-white/75">
              <li><Link href="/" className="hover:text-amber-400">Home</Link></li>
              <li><Link href="/listings" className="hover:text-amber-400">Browse Listings</Link></li>
              <li><Link href="/categories" className="hover:text-amber-400">Categories</Link></li>
              <li><Link href="/about" className="hover:text-amber-400">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-amber-400">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-4">Support</h4>
            <ul className="space-y-2 text-sm text-white/75">
              <li><Link href="/about" className="hover:text-amber-400">How It Works</Link></li>
              <li><Link href="/terms" className="hover:text-amber-400">Terms & Conditions</Link></li>
              <li><Link href="/contact" className="hover:text-amber-400">Help Center</Link></li>
              <li><Link href="/register?intent=sell" className="hover:text-amber-400">Become a Seller</Link></li>
            </ul>
            <div className="mt-5 space-y-2 text-sm text-white/75">
              <p className="flex items-center gap-2"><MapPin size={14} className="text-amber-400" /> Dhaka, Bangladesh</p>
              <p className="flex items-center gap-2"><Phone size={14} className="text-amber-400" /> +880 1700-000000</p>
              <p className="flex items-center gap-2"><Mail size={14} className="text-amber-400" /> support@bechedaw.com</p>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-4">Newsletter</h4>
            <p className="text-sm text-white/75 mb-4">Get updates on new listings, deals, and community tips.</p>
            <form className="space-y-3" onSubmit={(e) => e.preventDefault()}>
              <input type="email" placeholder="Your email address" className="input input-bordered w-full bg-white/10 border-white/20 text-white placeholder:text-white/40" />
              <button className="btn w-full bg-amber-400 text-[#132A28] border-amber-400 hover:bg-amber-300">Subscribe</button>
            </form>
            <p className="text-xs text-white/45 mt-3">UI only. No spam, ever.</p>
          </div>
        </div>

        <div className="border-t border-white/10 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-3 text-sm text-white/60">
          <p>© {new Date().getFullYear()} Bechedaw.com. All rights reserved.</p>
          <p>Built for safe community buying & selling.</p>
        </div>
      </div>
    </footer>
  );
}
