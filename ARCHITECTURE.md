# NOVA Architecture Guide

## Architectural Principles
NOVA follows a modular, component-driven architecture separating:
1. **Presentation Layer**: React UI components (Atomic design: Atoms, Molecules, Organisms, Pages).
2. **State Management**: React Context (`StoreContext`) handling cart, wishlist, auth state, and UI toggles.
3. **Data Layer / Service Abstraction**: Centralized mock services (`src/services/`) designed to be replaced with Supabase client queries without modifying UI components.
4. **Security Boundary**: Client-side state is strictly for presentation and user interaction. Pricing, inventory validation, discounts, and payment verification are structured for future server-side (Supabase RPC / Edge Functions) authorization.

## Folder Structure
```
/src
  ├── assets/          # Unbundled media assets
  ├── components/      # Reusable UI components
  │   ├── admin/       # Admin suite components
  │   ├── common/      # Header, Footer, AnnouncementBar, Toast
  │   ├── products/    # ProductCard, Gallery, Specs, Reviews
  │   └── commerce/    # Cart, MiniCart, Checkout components
  ├── context/         # Global StoreContext & State providers
  ├── data/            # Centralized mock data (products, orders, customers)
  ├── services/        # Data services (abstracted for Supabase integration)
  ├── pages/           # Customer & Admin page views
  ├── App.tsx          # Root router & layout switch
  └── index.css        # Tailwind CSS imports & design tokens
```

## Future Supabase & Razorpay Integration Strategy
- **Authentication**: Supabase Auth (Email & Password login/signup).
- **Database**: PostgreSQL tables (`products`, `orders`, `order_items`, `customers`, `reviews`, `coupons`).
- **Payments**: Razorpay server-side webhook integration via Supabase Edge Functions.
