# Bechedaw.com — Community Buy & Sell Marketplace for Pre-Owned Goods

Bechedaw.com is a full-stack, role-based community marketplace where users can buy and sell pre-owned products. It provides a trusted, organized digital space for listing pre-owned items, discovering affordable second-hand goods, and completing secure transactions with admin oversight.

## Live Links
- **Client (Live Site):** https://client-vvvo-xi.vercel.app
- **Server (API):** https://bechedaw-api-ten.vercel.app
- **API Health:** https://bechedaw-api-ten.vercel.app/api/health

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
**Frontend:** Next.js 15 (App Router), TypeScript, Tailwind CSS, DaisyUI, Framer Motion  
**Backend:** Node.js, Express.js, TypeScript, MongoDB (Mongoose), JWT + bcrypt RBAC, Zod  
**Payments:** Stripe (primary) / SSLCommerz (configurable)  
**AI:** Google Gemini API (via backend proxy)

## Project Structure
```
/client   # Next.js frontend
/server   # Express.js API
```

## Test Credentials
> The Admin account is automatically ensured on server startup via `ensureAdmin()` (override with `ADMIN_EMAIL` / `ADMIN_PASSWORD`). User and Seller accounts can be created through `/register`; seller approval is performed by the Admin.

| Role   | Email                        | Password  |
|--------|------------------------------|-----------|
| Admin  | mohammedshohel.info@gmail.com | Admin@123 |
| User   | Register at `/login` → Create an account | Your choice |
| Seller | Register as User, then apply at `/dashboard/user/become-seller` and wait for Admin approval | Your choice |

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
- tailwindcss, autoprefixer, postcss, daisyui, framer-motion
- axios, zod
- react-hot-toast, lucide-react
- recharts (dashboard charts)

### Server
- express, cors, cookie-parser, dotenv
- mongoose
- jsonwebtoken, bcryptjs
- stripe
- @google/generative-ai
- zod
- helmet, morgan
- typescript, ts-node-dev, @types/*

## Deployment Notes
- Vercel projects: `client-vvvo` (root directory `client`) and `bechedaw-api` (root directory `server`).
- Server environment variables: `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, plus optional `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `GEMINI_API_KEY`.
- Client environment variables: `NEXT_PUBLIC_API_URL=https://bechedaw-api-ten.vercel.app/api` and `NEXT_PUBLIC_APP_URL=https://client-vvvo-xi.vercel.app`.
- CORS allows `CLIENT_URL`, localhost, and `*.vercel.app` origins.
- Set Stripe webhook/callback URLs to the deployed server; add `GEMINI_API_KEY` to enable live AI recommendations (the assistant falls back to DB-grounded responses without it).

## Author
Mohammed Shohel
