# NOVA Supabase Architecture & Database Security Design

## 1. Architecture Overview

```text
React UI Components
↓
StoreContext / Page State Orchestration
↓
Repository Layer (productRepository, reviewRepository, orderRepository, customerRepository, couponRepository)
↓
Supabase Client (@supabase/supabase-js)
├── PostgreSQL Relational Tables & Constraints
├── Supabase Auth (auth.users identity management)
├── Automatic Profile Provisioning Trigger (on_auth_user_created)
├── Role Escalation Protection Trigger (tr_profiles_role_protection)
└── Row Level Security (RLS) Policies & Admin Helper (`is_admin()`)
```

---

## 2. Database Tables & Schema Design

| Table Name | Purpose | Key Columns |
|---|---|---|
| `profiles` | User profile data linked to `auth.users` | `id` (FK to `auth.users`), `full_name`, `phone`, `role` |
| `categories` | Product categories hierarchy | `id`, `name`, `slug`, `description` |
| `products` | Core product catalog & authoritative stock | `id`, `category_id`, `name`, `slug`, `price`, `stock`, `sku` |
| `product_images` | Relational image gallery per product | `id`, `product_id`, `image_url`, `sort_order` |
| `product_variants` | Product configuration options (colors, storage) | `id`, `product_id`, `name`, `options` (JSONB) |
| `reviews` | Customer product reviews | `id`, `product_id`, `user_id`, `rating`, `title`, `comment` |
| `addresses` | Saved customer delivery addresses | `id`, `user_id`, `address_line_1`, `city`, `pincode` |
| `wishlists` | User favorited products | `id`, `user_id`, `product_id` |
| `carts` & `cart_items` | Authenticated shopping cart state | `cart_id`, `product_id`, `quantity`, `price` |
| `orders` & `order_items` | Historical placed orders and immutable line items | `order_id`, `user_id`, `total`, `status`, `payment_status` |
| `coupons` & `coupon_usage` | Promotional discount codes and tracking | `code`, `discount_type`, `value`, `usage_limit` |

---

## 3. Role Security & Privilege Escalation Prevention

- **Customer vs Admin**: The `user_role` enum defines `'customer'` and `'admin'`.
- **Default Role**: New users registering via Supabase Auth automatically receive the `'customer'` role through the `on_auth_user_created` trigger.
- **Role Escalation Protection**: The `prevent_role_escalation()` trigger intercepts `UPDATE` operations on `profiles`. If the executing user is not an admin (`public.is_admin()`), any attempt to modify the `role` column is silently reverted to the original value. This prevents clients from escalating privileges from `customer` to `admin`.

---

## 4. Admin Authorization & RLS Strategy

- **Admin Helper Function**: `public.is_admin()` is a `SECURITY DEFINER` function with a fixed `search_path = public, pg_temp` that checks whether `auth.uid()` has `role = 'admin'` in `profiles`. It is marked `STABLE` for query optimization.
- **Catalog Management**: `products`, `categories`, `product_images`, `product_variants`, and `coupons` allow public read (`SELECT`), while write operations (`INSERT`, `UPDATE`, `DELETE`) are strictly restricted to admins using `public.is_admin()`.
- **Order Protection**: Customers can read their own orders and order items. Direct client `INSERT`, `UPDATE`, or `DELETE` on `orders` and `order_items` is prohibited for customers; order creation is reserved for trusted server-side transactions.

---

## 5. Inventory Authority

- **Authoritative Stock**: Stock is stored at the product level (`products.stock`).
- **Product Variants**: `product_variants` store display options and attributes as JSONB. They do not maintain independent competing stock counters, avoiding drift between product stock and variant stock.

---

## 6. Migration Strategy & Reproducibility

1. **Schema Deployment**: Execute `supabase/migrations/20261126000000_nova_initial_schema.sql` on a fresh Supabase project to provision tables, enums, triggers, and RLS policies.
2. **Seed Data**: Transform mock data arrays into SQL seed statements.
3. **Repository Refactoring**: Connect repository methods to Supabase client queries.
