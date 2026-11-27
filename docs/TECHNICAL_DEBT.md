# NOVA Technical Debt Audit & Ranking

## Priority Levels
- **P0 = Architecture / Functionality Blocker**: Prevents reliable deep-linking or secure transaction flow.
- **P1 = Major Functionality Problem**: Limits UX resilience or edge-case handling.
- **P2 = Important Quality Problem**: Affects code cleanliness, typing, or performance.
- **P3 = Polish / Optional Improvement**: Minor styling or animation enhancements.

## Technical Debt Log

| ID | Category | Severity | Description | Recommendation |
|---|---|---|---|---|
| TD-01 | Routing | **RESOLVED** | In-memory custom route state (`currentRoute`) prevented URL deep linking and browser history navigation. | Migrated navigation to React Router (`react-router-dom`). |
| TD-02 | Security / Logic | **P0** | Cart totals, shipping, and discount calculations occur entirely on the client without server-authoritative validation. | Abstract calculation logic into server-side RPC functions / API endpoints for Supabase. |
| TD-03 | Reviews Association | **RESOLVED** | Reviews lacked explicit relational mapping to product IDs. | Created reviewRepository and added explicit productId mapping to all reviews. |
| TD-04 | State Persistence | **P1** | Heavy reliance on `localStorage` without fallback synchronization or optimistic locking for admin actions. | Prepare repository layer for Supabase real-time subscriptions and database mutations. |
| TD-05 | TypeScript | **P2** | Occasional `any` types used in order management and admin tables. | Strict typing across all admin and checkout payloads. |
| TD-06 | SEO & Metadata | **RESOLVED** | Dynamic page titles, meta descriptions, canonicals, OG tags, and JSON-LD structured data were missing. | Implemented centralized SeoHead component and JSON-LD structured data generation. |
| TD-07 | Accessibility | **RESOLVED** | Icon buttons and overlays lacked comprehensive aria-labels and keyboard focus/Escape handling. | Added aria-labels to all icon buttons and implemented Escape key handling for overlays. |
| TD-08 | Form Validation | **RESOLVED** | Checkout and review forms lacked robust runtime validation. | Implemented Zod schemas for checkout, reviews, coupons, products, and localStorage safe-parsing. |
| TD-09 | Image Optimization | **RESOLVED** | Images lacked lazy loading attributes across cards. | Added loading="lazy" and decoding="async" to ProductCard images. |
| TD-10 | Bundle Size | **RESOLVED** | All pages loaded eagerly in a single monolithic bundle. | Implemented route-level code splitting using React.lazy and Suspense. |
