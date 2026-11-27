# NOVA Order Lifecycle & Financial Coherence Architecture

## 1. Authoritative State Matrix

| Fulfillment Status (`status`) | Payment Status (`payment_status`) | Allowed? | Meaning / Rules |
|---|---|---|---|
| `Pending` | `Pending` | **Yes** | Initial state when order is placed during checkout. |
| `Confirmed` | `Paid` | **Yes** | Successfully paid order awaiting processing. |
| `Processing` | `Paid` | **Yes** | Order being prepared in warehouse. |
| `Packed` | `Paid` | **Yes** | Order packed and ready for dispatch. |
| `Shipped` | `Paid` | **Yes** | Order dispatched with carrier. |
| `Delivered` | `Paid` | **Yes** | Order successfully delivered to customer. |
| `Cancelled` | `Pending` | **Yes** | Unpaid order cancelled before payment completion. |
| `Cancelled` | `Refunded` | **Yes** | Paid order cancelled and refunded via trusted Razorpay refund workflow. |
| `Delivered` | `Refunded` | **Yes** | Delivered order returned and refunded. |
| `Shipped` | `Cancelled` | **No** | Forbidden (Shipped orders cannot be arbitrarily cancelled without return processing). |
| `Delivered` | `Cancelled` | **No** | Forbidden. |

---

## 2. Refund Architecture

- **Trusted Edge Function**: `refund-razorpay-payment` authenticates admin callers, validates paid order status, and invokes the Razorpay Refund API server-side.
- **Atomic Finalization RPC**: `finalize_refunded_order` (service-role only) updates `payment_status` to `Refunded`, cancels the order, and atomically restores inventory stock (`products.stock`) for unshipped items.
