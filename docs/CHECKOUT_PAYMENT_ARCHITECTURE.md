# NOVA Checkout & Payment Architecture (Razorpay + Supabase)

## 1. Architecture Overview

```text
Customer Browser
      ↓ (Supabase Auth Bearer Token)
Supabase Edge Function: create-razorpay-order / verify-razorpay-payment
      ↓ (Server-side price lookup, stock check & HMAC verification)
Supabase Service-Role Database Client (Privileged)
      ↓ (Secure RPC invocation)
PostgreSQL RPC: finalize_paid_order (SECURITY DEFINER, EXECUTE restricted to service_role)
      ↓ (Atomic stock decrement & payment status update)
Paid NOVA Order Confirmed
```

---

## 2. Trust Boundary & Security Fix

- **RPC Revocation**: `public.finalize_paid_order(...)` has had `EXECUTE` explicitly revoked from `anon`, `authenticated`, and `PUBLIC`. It can now *only* be invoked by trusted server-side Edge Functions using the `SUPABASE_SERVICE_ROLE_KEY`.
- **Edge Function Authorization**: `verify-razorpay-payment` authenticates the user session, verifies order ownership (`user_id = auth.uid()`), checks Razorpay order matching, and cryptographically validates the HMAC SHA-256 signature before utilizing the service-role client to call `finalize_paid_order`.
- **Webhook Security**: `razorpay-webhook` verifies `x-razorpay-signature` against `RAZORPAY_WEBHOOK_SECRET` before performing idempotent finalization.
