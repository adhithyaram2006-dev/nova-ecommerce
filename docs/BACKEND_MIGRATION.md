# NOVA Backend Migration Blueprint

## 1. Architecture Overview

### Current Frontend Architecture
```text
React UI Components
↓
StoreContext / Page State Orchestration
↓
Repository Layer (productRepository, reviewRepository, orderRepository, customerRepository, couponRepository)
↓
Local Persistence / Mock Data (localStorage / mockData.ts)
```

### Target Backend Architecture
```text
React UI Components
↓
StoreContext / Page State Orchestration
↓
Repository Layer (Supabase-backed implementations)
↓
Supabase Client
├── PostgreSQL Database (Relational Tables & RLS)
├── Supabase Auth (Email/Password authentication & user sessions)
├── Supabase Storage (Product and user media assets)
└── Row Level Security (Secure data access per user role)
```

---

## 2. Entity Inventory & Mapping Table

| Current Frontend Entity | Current Source | Future Supabase Table / Service |
|---|---|---|
| Product | `productRepository` / `mockData` | `products` |
| Category | Derived from product data | `categories` |
| Review | `reviewRepository` / `mockData` | `reviews` (relational `product_id`) |
| Order | `orderRepository` / `localStorage` | `orders` & `order_items` |
| Customer | `customerRepository` / `mockData` | `profiles` (linked to `auth.users`) |
| Address | StoreContext state / `localStorage` | `addresses` |
| Wishlist | StoreContext state / `localStorage` | `wishlists` |
| Cart | StoreContext state / `localStorage` | `cart_items` |
| Coupon | `couponRepository` / `mockData` | `coupons` |
| Inventory | Product stock property | `inventory` / `products.stock` |

---

## 3. Database Relationships

- **Categories ↔ Products**: One category contains many products.
- **Products ↔ Reviews**: One product has many reviews, explicitly mapped via `product_id`.
- **Profiles ↔ Orders**: One profile (customer) places many orders.
- **Orders ↔ Order Items**: One order contains many order items linked to products.
- **Profiles ↔ Addresses**: One profile has multiple saved delivery addresses.
- **Profiles ↔ Wishlists**: One profile maintains a list of favorited product IDs.
- **Profiles ↔ Cart Items**: One authenticated profile maintains cart line items.

---

## 4. Migration Risks & Ranking

### 1. Client-Authoritative Pricing & Order Totals (CRITICAL)
- **Risk**: Order subtotals, discounts, and totals are currently calculated client-side before being written to localStorage.
- **Mitigation**: Implement database constraints, secure server functions (or PostgreSQL triggers/RPCs), and authoritative price lookups during order settlement.

### 2. Authentication & Admin Authorization (HIGH)
- **Risk**: Admin routes (`/admin/*`) currently lack security guards and authentication.
- **Mitigation**: Introduce Supabase Auth (Email/Password), user roles in `profiles`, and PostgreSQL Row Level Security (RLS) policies to protect admin mutations and user profile data.

### 3. Inventory Concurrency & Stock Deduction (HIGH)
- **Risk**: Product stock is decremented purely via client-side state mutation.
- **Mitigation**: Handle inventory reservation and stock deduction atomically within database transactions during checkout.

### 4. Guest vs Authenticated Persistence (MEDIUM)
- **Risk**: Cart and wishlist are currently stored solely in browser `localStorage`.
- **Mitigation**: Support guest session persistence transitioning to database-backed carts upon sign-in.

### 5. Asynchronous Repository Interfaces (LOW)
- **Risk**: Repositories currently operate synchronously with in-memory/localStorage data.
- **Mitigation**: Prepare repository method signatures for async/Promise resolution to align with Supabase client data fetches.
