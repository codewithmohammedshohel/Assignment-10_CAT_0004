# Bechedaw Client

Next.js (App Router) frontend for **Bechedaw.com**.

## Scripts
- `npm run dev` — run locally
- `npm run build` — production build
- `npm start` — start production server

## Environment
Copy `.env.example` to `.env.local` and set:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Pages
- Public: Home, Browse Listings, Listing Details, Categories, About, Contact, Terms, Login, Register
- Buyer Dashboard: overview, orders, reviews, become-seller, profile
- Seller Dashboard: overview, listings CRUD, sales, purchases, profile
- Admin Dashboard: overview, users, sellers, listings, categories, orders, transactions, reviews

## Notes
- Uses JWT token from backend stored in localStorage and sent via Authorization header.
- Bechedaw Assistant chat widget calls `/api/ai/chat` on the backend.
