# NOVA Implementation Roadmap

## Phase 1: Architectural Foundation & Documentation (Completed)
- Project setup, design system tokens, folder structure, and documentation (`README.md`, `ARCHITECTURE.md`, `ROADMAP.md`, `DEVELOPMENT_RULES.md`).

## Phase 2: Core Customer Experience
- Homepage (Hero, Categories, Best Sellers, New Arrivals, Why NOVA).
- Shop & Category listing pages with filtering (Category, Price, Rating, Stock) and sorting.
- Search overlay with autocomplete and trending suggestions.
- Product Detail Page (PDP) with image gallery, variant selectors, stock indicators, shipping estimator, accordion specs, reviews breakdown, and bundle offers.

## Phase 3: Cart, Checkout & User Account
- Mini-cart slide-in drawer and full cart page with promo code application.
- Multi-step secure checkout (Information, Delivery, Payment with Razorpay simulation).
- Order success confirmation screen.
- Customer account dashboard, order history, shipment tracking timeline, and address book.

## Phase 4: Admin Dashboard Suite
- Admin home dashboard with revenue metrics, recent orders, and low-stock alerts.
- Product management CRUD (Add, edit, duplicate, archive, delete).
- Order fulfillment status management.
- Customer management, inventory control, review moderation, and coupon creation.

## Phase 5: Supabase & Razorpay Production Migration
- Provision Supabase project and apply database migration schemas.
- Connect Supabase Auth (Email & Password) and Row Level Security (RLS) policies.
- Integrate Razorpay payment gateway SDK for live order settlement.
