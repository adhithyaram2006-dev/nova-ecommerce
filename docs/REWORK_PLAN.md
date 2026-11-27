# NOVA Rework Plan

## Step-by-Step Remediation Roadmap

### Phase 1: Routing & Navigation Stabilization (Completed)
- Migrated custom in-memory routing to React Router (`react-router-dom`) supporting deep links, browser history, and 404 handling.

### Phase 2: Data Service & Repository Layer (Completed)
- Extracted mock data and query operations into typed repositories (`src/data/repositories/`) for products, reviews, orders, customers, and coupons.
- Fixed review relationships with explicit `productId`.
- Prepared architecture for future Supabase client integration.

### Phase 3: Form Validation & Checkout Robustness (Completed)
- Introduced runtime validation (Zod) for checkout, reviews, product creation, and safe-parsing persisted localStorage data.

### Phase 4: Accessibility & Keyboard Navigation (Completed)
- Audited and added comprehensive aria-labels to all icon-only buttons, implemented Escape key handlers for overlays/modals, and verified semantic HTML and keyboard accessibility.

### Phase 5: SEO, Document Metadata & Structured Data (Completed)
- Implemented reactive `SeoHead` component, dynamic document titles, meta descriptions, canonical URLs, robots directives, Open Graph, Twitter cards, and JSON-LD structured data (Organization, WebSite, Product, BreadcrumbList).

### Phase 8: Supabase Database Architecture & Schema Design (Completed)
- Designed production-grade PostgreSQL relational schema (`profiles`, `categories`, `products`, `product_images`, `product_variants`, `reviews`, `addresses`, `wishlists`, `carts`, `cart_items`, `orders`, `order_items`, `coupons`, `coupon_usage`), established RLS policies, initialized Supabase client (`src/lib/supabase.ts`), and created `/docs/SUPABASE_ARCHITECTURE.md`.

### Phase 9: Supabase Auth, Repositories & Payments (Pending)
- Connect Supabase Auth and migrate repositories to query Supabase tables.
- Integrate Razorpay payment gateway SDK.
