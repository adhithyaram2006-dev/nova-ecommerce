# NOVA Architecture Documentation

## 1. Entry Point & Component Hierarchy
- **Entry**: `src/main.tsx` renders `App.tsx` wrapped in `StoreProvider`.
- **Layout Shell**: `MainLayout` in `App.tsx` switches between customer view (AnnouncementBar, Header, Footer, MobileNav, SearchOverlay, MiniCart, Toast) and Admin view (`AdminSidebar` + subpages).

## 2. State Management Architecture
- **Global Store**: `StoreContext` (`src/context/StoreContext.tsx`) manages all application state:
  - Products catalog, cart items, wishlist IDs, orders, customers, coupons, reviews, addresses.
  - UI modal/drawer toggles (`isMiniCartOpen`, `isSearchOpen`, `isMobileFilterOpen`).
  - Theme preference (`theme`) with `localStorage` persistence and automatic root `.dark` toggling.
  - Toast notification queue.

## 3. Routing Architecture
- **React Router**: `react-router-dom` (`src/routes/AppRoutes.tsx`) is now the sole routing system.
- **StoreContext Separation**: StoreContext no longer owns navigation (`currentRoute`, `routeParam`, and `navigateTo` have been removed).
- **URL Parameters**: Used for dynamic routes such as `/product/:slug` and `/shop/:category`.
- **Search Parameters**: Reserved for Shop and search query filters (`/shop?category=...`, `/search?q=...`).
- **Admin Routing**: Real admin routes (`/admin`, `/admin/products`, `/admin/orders`, etc.) are established. Authentication/authorization will be added in a subsequent phase.

## 4. Repository & Data-Access Layer
- **Repositories**: `src/data/repositories/` provides strongly typed repository interfaces and local implementations (`productRepository`, `reviewRepository`, `orderRepository`, `customerRepository`, `couponRepository`).
- **Data Flow**: UI / StoreContext → Repository contracts → Local/localStorage storage implementation.
- **Review Relationship**: Reviews explicitly link to products via `productId`.
- **Future Supabase Integration**: Local repositories can be replaced with Supabase-backed repository implementations without modifying component presentation logic.

## 5. Data & Storage Strategy
- Currently utilizes mock datasets (`src/data/mockData.ts`) persisted into `localStorage` (`nova_products`, `nova_cart`, `nova_wishlist`, `nova_orders`, `nova_reviews`, `nova_theme`).
- **Future Backend Readiness**: State setters and mock actions are isolated so they can be refactored into async Supabase client calls (`supabase.from('products').select()`, etc.) without altering component presentation logic.

## 6. Runtime Validation & Security Boundary
- **Compile-Time Validation**: TypeScript types.
- **Runtime Validation**: Zod schemas (`src/validation/schemas/`) validating user inputs (checkout, reviews, coupons) and safe parsing persisted `localStorage` data with graceful fallbacks.
- **Security Boundary**: Client-side Zod validation ensures correctness, data shape, and user-friendly UX errors, but does NOT guarantee price integrity, payment security, authorization, or inventory authorization. These require backend enforcement (Supabase / server endpoints).

## 7. Accessibility (A11y) & Semantic Standards
- **Semantic HTML**: Proper use of `<header>`, `<nav>`, `<main>`, `<footer>`, `<section>`, and `<button>`.
- **Accessible Names**: Comprehensive `aria-label` coverage on icon-only buttons (search, cart, wishlist, mobile menu, close, quantity adjusters).
- **Keyboard Navigation**: Focus management, Escape key handlers for overlays/modals (SearchOverlay, MiniCart, MobileNav), and visible focus rings (`focus-visible`).

## 8. SEO & Document Metadata Architecture
- **SeoHead Component**: React component (`src/seo/SeoHead.tsx`) managing reactive document title, meta description, robots directives (`index, follow` vs `noindex`), canonical URLs, Open Graph, and Twitter cards.
- **Structured Data (JSON-LD)**: Centralized schema generators (`src/seo/structuredData.ts`) providing valid Organization, WebSite, Product, and BreadcrumbList schemas.
- **Vite SPA Limitation**: Client-side head manipulation works for client routing, but crawler rendering behavior depends on SPA rendering capabilities (future SSR/prerendering planned if required).

## 9. Performance & Asset Optimization
- **Route-Level Code Splitting**: All major customer and admin pages are code-split using `React.lazy()` and `Suspense` with a lightweight `PageLoader` fallback in `src/routes/AppRoutes.tsx`.
- **Asset Loading**: Images across product cards (`ProductCard.tsx`) use `loading="lazy"` and `decoding="async"`.
- **Bundle Tree-Shaking**: Direct named imports from `lucide-react` ensure optimal icon tree-shaking.

## 4. Styling & Design Tokens
- **Tailwind CSS v4** with CSS variables defined in `src/index.css`:
  - Light mode: Background `#FAFAF9`, Surface `#FFFFFF`, Primary `#111111`, Secondary `#6B7280`, Border `#E5E7EB`.
  - Dark mode: Background `#0A0A0A`, Surface `#171717`, Primary `#FAFAFA`, Secondary `#A3A3A3`, Border `#262626`.
