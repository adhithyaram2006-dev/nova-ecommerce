# NOVA Supabase Data Migration & Repository Architecture

## 1. Repository Migration Matrix

| Repository | Previous Source | New Source | Status | Notes |
|---|---|---|---|---|
| `productRepository` | Mock / localStorage | Supabase (`products`, `categories`, `product_images`, `product_variants`) | **Migrated** | Supabase reads active; failures throw explicit errors when configured. |
| `reviewRepository` | Mock / localStorage | Supabase (`reviews`) | **Migrated** | Relational queries tied to `product_id`. |
| `couponRepository` | Mock / localStorage | Supabase (`coupons`) | **Migrated** | Database coupons retrieved securely. |
| `orderRepository` | Mock / localStorage | Supabase (`orders`, `order_items`) | **Migrated (Read-Only)** | Order history reads migrated. Creation deferred to trusted backend transaction layer. |
| `customerRepository` | Mock / localStorage | Supabase (`profiles`) | **Migrated** | Authenticated profiles linked to `auth.users`. |
| `addressRepository` | LocalStorage | Supabase (`addresses`) | **Migrated** | Authenticated user addresses fully backed by Supabase with RLS. |
| `cartRepository` | LocalStorage | Supabase (`carts`, `cart_items`) | **Migrated** | Authenticated cart synced with database; guest cart uses temporary local storage. |
| `wishlistRepository` | LocalStorage | Supabase (`wishlists`) | **Migrated** | Authenticated wishlist synced with database. |

---

## 2. Fallback Rule & Error Boundary

- `SUPABASE_CONFIGURED === true`: **Supabase is authoritative**. If a database query fails, an explicit error is thrown and surfaced; mock/local fallback data is never silently substituted.
- `SUPABASE_CONFIGURED === false`: Local development and preview mode fall back to mock data / localStorage.

---

## 3. LocalStorage Audit

- `nova_cart`: Temporary guest cart state.
- `nova_wishlist`: Client-side saved wishlist IDs for guests.
- UI Preferences: Theme state and drawer toggles.
- All production data (profiles, addresses, cart items, wishlists, orders, products, reviews) is backed by Supabase when authenticated/configured.
