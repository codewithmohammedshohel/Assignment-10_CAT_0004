# Bechedaw.com — Community Buy & Sell Marketplace for Pre-Owned Goods

Bechedaw.com is a full-stack, role-based community marketplace where users can buy and sell pre-owned products. It provides a trusted, organized digital space for listing pre-owned items, discovering affordable second-hand goods, and completing secure transactions with admin oversight.

## Live Links
- **Client (Live Site):** https://bechedaw-com.vercel.app (update after deployment)
- **Server (API):** https://bechedaw-api.vercel.app (update after deployment)

## Purpose
Buying and selling pre-owned goods through informal channels is risky and unorganized. Bechedaw.com solves this with verified sellers, moderated listings, structured search, secure payments, buyer reviews, and role-based admin control.

## Key Features
- **Role-based access (Admin / User / Seller):** Secure RBAC across frontend routes and backend APIs.
- **Seller verification workflow:** Users can register as sellers or apply later; admins approve/reject applications before selling is enabled.
- **Moderated product listings:** Sellers create listings, admins approve/reject/feature them before public visibility.
- **Advanced marketplace browsing:** Search, category filter, price range, condition, location, sorting, and backend pagination.
- **Secure checkout:** Stripe/SSLCommerz payment flow with server-side verification, unique transaction IDs, and duplicate-payment protection.
- **Order lifecycle:** Pending → Confirmed → Shipped → Delivered (with cancel/refund handling).
- **Reviews & trust:** Buyers can review delivered orders once per order; seller trust built from real feedback.
- **AI Shopping Assistant (Bechedaw Assistant):** Gemini-powered chat that recommends real platform listings, explains conditions/pricing, and answers FAQs (no invented data).
- **Dashboards for all roles:** Dedicated User, Seller, and Admin dashboards with stats, management tools, and charts.
- **Analytics via MongoDB aggregation:** Revenue, trends, status distribution, popular categories, and seller/order metrics computed on the backend.

## Tech Stack
**Frontend:** Next.js (App Router), TypeScript, Tailwind CSS, DaisyUI, Framer Motion, BetterAuth client  
**Backend:** Node.js, Express.js, TypeScript, MongoDB (Mongoose), BetterAuth (MongoDB adapter + JWT), Zod  
**Payments:** Stripe (primary) / SSLCommerz (configurable)  
**AI:** Google Gemini API (via backend proxy)

## Project Structure
```
/client   # Next.js frontend
/server   # Express.js API
```

## Test Credentials
> Update these after seeding/deployment.

| Role   | Email                        | Password  |
|--------|------------------------------|-----------|
| Admin  | mohammedshohel.info@gmail.com | Admin@123 |
| User   | buyer@bechedaw.com           | User@123  |
| Seller | seller@bechedaw.com          | Seller@123|

## Environment Variables

### Server (`server/.env`)
```
PORT=5000
CLIENT_URL=http://localhost:3000
MONGODB_URI=your_mongodb_uri
BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:5000
JWT_SECRET=your_jwt_secret
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
GEMINI_API_KEY=your_gemini_api_key
```

### Client (`client/.env.local`)
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:5000
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
```

## Local Setup
### 1) Clone
```bash
git clone https://github.com/codewithmohammedshohel/Assignment-10_CAT_0004.git
cd Assignment-10_CAT_0004
```

### 2) Server
```bash
cd server
npm install
cp .env.example .env   # fill values
npm run dev
```

### 3) Client
```bash
cd client
npm install
cp .env.example .env.local   # fill values
npm run dev
```

## NPM Packages
### Client
- next, react, react-dom, typescript
- tailwindcss, daisyui, framer-motion
- better-auth, @better-auth/react (auth client)
- axios, @tanstack/react-query
- react-hook-form, zod, @hookform/resolvers
- react-hot-toast, lucide-react
- recharts (dashboard charts)
- stripe @stripe/stripe-js @stripe/react-stripe-js

### Server
- express, cors, cookie-parser, dotenv
- mongoose, mongodb
- better-auth (MongoDB adapter, JWT plugin)
- jsonwebtoken, bcryptjs
- stripe
- @google/generative-ai
- zod, multer, cloudinary (image upload)
- helmet, morgan, express-rate-limit
- typescript, ts-node-dev, @types/*

## Deployment Notes
- Set all environment variables in the hosting dashboard (Vercel/Render/etc.).
- Configure CORS to allow the deployed client origin.
- Ensure Stripe webhook/callback URLs point to the deployed server.
- Verify auth, RBAC, and payment flows in production.

## Author
Mohammed Shohel
