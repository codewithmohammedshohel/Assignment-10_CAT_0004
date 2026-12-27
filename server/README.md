# Bechedaw Server (API)

Express + TypeScript + MongoDB backend for Bechedaw.com.

## Features
- JWT authentication with role-based authorization (admin/user/seller)
- Seller application approval workflow
- Listing CRUD with moderation, search/filter/sort/pagination
- Order lifecycle and Stripe payment verification
- Reviews (delivered orders only, one per order)
- Dashboard analytics via MongoDB aggregation pipelines
- Bechedaw AI Assistant endpoint (Gemini) grounded in real marketplace data

## Scripts
- `npm run dev` - start dev server
- `npm run build` - compile TypeScript
- `npm start` - run compiled server
- `npm run seed:admin` - seed default admin user

## API Base
`/api`

Main routes:
- `/api/auth` - register, login, me
- `/api/users` - profile, wishlist, admin user management
- `/api/categories` - category CRUD
- `/api/listings` - browse/create/update/moderate listings
- `/api/orders` - order creation and status flow
- `/api/payments` - payment intent + confirmation
- `/api/reviews` - reviews
- `/api/seller-applications` - seller apply/review
- `/api/stats` - admin/seller/user dashboard stats
- `/api/ai/chat` - Bechedaw Assistant
