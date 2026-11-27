-- ============================================================================
-- NOVA ECOMMERCE CHECKOUT & PAYMENT MIGRATION
-- Target: Supabase / PostgreSQL 15+
-- ============================================================================

-- 1. Add Razorpay tracking columns to orders table
ALTER TABLE orders 
  ADD COLUMN IF NOT EXISTS razorpay_order_id TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS razorpay_payment_id TEXT,
  ADD COLUMN IF NOT EXISTS razorpay_signature TEXT;

-- 2. Atomic Payment Finalization & Inventory Decrement RPC
CREATE OR REPLACE FUNCTION public.finalize_paid_order(
  p_order_id TEXT,
  p_razorpay_payment_id TEXT,
  p_razorpay_signature TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_order RECORD;
  v_item RECORD;
  v_current_stock INT;
BEGIN
  -- Lock the order row for atomic update
  SELECT * INTO v_order FROM orders WHERE id = p_order_id FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Order not found');
  END IF;

  -- Verify order is still pending payment
  IF v_order.payment_status = 'Paid' THEN
    RETURN jsonb_build_object('success', true, 'message', 'Order already finalized');
  END IF;

  IF v_order.status = 'Cancelled' THEN
    RETURN jsonb_build_object('success', false, 'error', 'Cannot finalize cancelled order');
  END IF;

  -- Iterate through order items to verify and atomically decrement stock
  FOR v_item IN SELECT * FROM order_items WHERE order_id = p_order_id LOOP
    IF v_item.product_id IS NOT NULL THEN
      -- Attempt atomic stock decrement with row-level safety
      UPDATE products
      SET stock = stock - v_item.quantity
      WHERE id = v_item.product_id AND stock >= v_item.quantity
      RETURNING stock INTO v_current_stock;

      IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Insufficient stock for product ID: ' || v_item.product_id);
      END IF;
    END IF;
  END LOOP;

  -- Update order status to Confirmed & Paid
  UPDATE orders
  SET 
    status = 'Confirmed',
    payment_status = 'Paid',
    razorpay_payment_id = p_razorpay_payment_id,
    razorpay_signature = p_razorpay_signature,
    updated_at = NOW()
  WHERE id = p_order_id;

  RETURN jsonb_build_object('success', true, 'order_id', p_order_id);
END;
$$;

-- Grant execute on RPC to authenticated users and service role
GRANT EXECUTE ON FUNCTION public.finalize_paid_order(TEXT, TEXT, TEXT) TO authenticated, service_role;
