# NOVA Current State Audit

## 1. Project Overview & Stack
- **Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS v4 + custom design tokens (`src/index.css`)
- **Icons**: Lucide React
- **Persistence**: `localStorage` (products, cart, wishlist, orders, reviews, theme)

## 2. Customer-Facing Pages Mapped
| Page Name | File Path | Route Key | Purpose | Data / State Dependencies |
|---|---|---|---|---|
| Homepage | `src/pages/Home.tsx` | `home` | Landing, featured categories, best sellers, new arrivals, trust elements | `products`, `navigateTo`, `showToast` |
| Shop Listing | `src/pages/Shop.tsx` | `shop` | Product grid with category/price/rating filters and sorting | `products`, `routeParam`, `navigateTo` |
| Product Detail (PDP) | `src/pages/ProductDetail.tsx` | `product` | Gallery, variant selectors, pricing, specs accordion, reviews, bundle | `products`, `routeParam`, `cart`, `wishlist` |
| Cart Page | `src/pages/CartPage.tsx` | `cart` | Full cart review, item quantity updates, promo code application | `cart`, `cartSubtotal`, `appliedCoupon`, `cartTotal` |
| Checkout Page | `src/pages/CheckoutPage.tsx` | `checkout` | Multi-step information, delivery, and payment method simulation | `cart`, `cartTotal`, `createOrder`, `addresses` |
| Order Success | `src/pages/OrderSuccess.tsx` | `order-success` | Order confirmation screen, order ID, estimated delivery | `orders`, `routeParam` |
| Wishlist | `src/pages/WishlistPage.tsx` | `wishlist` | Saved favorite products | `wishlist`, `products` |
| Account Dashboard | `src/pages/AccountPage.tsx` | `account` | Customer profile, order history, shipment timeline, address book | `orders`, `addresses`, `wishlist` |
| Help / FAQ | `src/pages/HelpPage.tsx` | `help` | Searchable customer service FAQs | None |
| Contact Us | `src/pages/ContactPage.tsx` | `contact` | Support contact form | `showToast` |
| About Us | `src/pages/AboutPage.tsx` | `about` | Brand philosophy and story | None |
| Legal Pages | `src/pages/LegalPages.tsx` | `privacy`, `terms`, etc. | Privacy, terms, shipping, returns, and cookie policies | `currentRoute` |
| 404 Not Found | `src/pages/NotFoundPage.tsx` | `*` | Missing page handler | `navigateTo` |

## 3. Admin Functionality Mapped
| Admin Area | File Path | Route Key | CRUD Support | Description |
|---|---|---|---|---|
| Dashboard | `src/pages/AdminDashboard.tsx` | `admin` | Read | Revenue metrics, recent orders table, low-stock warnings |
| Products | `src/pages/AdminProducts.tsx` | `admin-products` | Create, Read, Delete | Product catalog table and "Add Product" modal |
| Orders | `src/pages/AdminOrders.tsx` | `admin-orders` | Read, Update | Order fulfillment status management |
| Customers | `src/pages/AdminCustomers.tsx` | `admin-customers` | Read | Registered customers list and metrics |
| Inventory | `src/pages/AdminInventory.tsx` | `admin-inventory` | Read | Stock levels and critical threshold indicators |
| Reviews | `src/pages/AdminReviews.tsx` | `admin-reviews` | Read, Delete | Customer review moderation |
| Coupons | `src/pages/AdminCoupons.tsx` | `admin-coupons` | Create, Read, Delete | Promo codes and discount management |

## 4. Routing Mechanism Analysis
- **Current Implementation**: Custom in-memory state (`currentRoute` and `routeParam`) managed in `StoreContext`.
- **Limitations**:
  - Cannot directly open deep links via browser URL path (e.g. `/product/nova-air-pro` falls back to home unless parsed).
  - Browser back/forward navigation does not synchronize with custom state.
  - Refresh resets route to default (`home`).

## 5. Product Data & Categories
- **Total Products**: 30 products across 6 categories:
  1. Audio (5 products)
  2. Mobile (5 products)
  3. Wearables (5 products)
  4. Computing (5 products)
  5. Accessories (5 products)
  6. Smart Home (5 products)
- **Model Fields**: `id`, `slug`, `brand`, `name`, `category`, `subcategory`, `price`, `compareAtPrice`, `discountPercentage`, `rating`, `reviewCount`, `description`, `shortDescription`, `images`, `colors`, `variants`, `stock`, `sku`, `features`, `specifications`, `shippingInfo`, `warranty`, `tags`, flags (`isNew`, `isFeatured`, `isBestSeller`, `isOnSale`).

## 6. Business Logic & Calculations
- Stored/calculated in `StoreContext.tsx`:
  - Cart subtotal (`cartSubtotal`)
  - Shipping fee (`shippingFee` = free over ₹2,999 or ₹199)
  - Discount (`discount` from fixed or percentage coupons)
  - Cart total (`cartTotal`)
  - Stock validation & quantity increments/decrements.
