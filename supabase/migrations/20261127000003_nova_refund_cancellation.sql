-- ============================================================================
-- NOVA ECOMMERCE REFUND & CANCELLATION FINANCIAL COHERENCE MIGRATION
-- Target: Supabase / PostgreSQL 15+
-- ============================================================================

-- 1. Corrected Admin Order Status RPC with Strict Financial Coherence
CREATE OR REPLACE FUNCTION public.admin_update_order_status(
  p_order_id TEXT,
  p_new_status order_status
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_order RECORD;
  v_current_status order_status;
  v_is_valid_transition BOOLEAN := false;
BEGIN
  -- 1. Verify Admin Authorization
  IF NOT public.is_admin() THEN
    RETURN jsonb_build_object('success', false, 'error', 'Unauthorized: Admin privileges required');
  END IF;

  -- 2. Lock and fetch order
  SELECT * INTO v_order FROM orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Order not found');
  END IF;

  v_current_status := v_order.status;

  -- 3. Enforce Strict State Machine Transitions (Preventing Shipped/Delivered -> Cancelled)
  IF v_current_status = 'Pending' AND p_new_status IN ('Confirmed', 'Cancelled') THEN
    v_is_valid_transition := true;
  ELSIF v_current_status = 'Confirmed' AND p_new_status IN ('Processing', 'Cancelled') THEN
    v_is_valid_transition := true;
  ELSIF v_current_status = 'Processing' AND p_new_status IN ('Packed', 'Cancelled') THEN
    v_is_valid_transition := true;
  ELSIF v_current_status = 'Packed' AND p_new_status IN ('Shipped', 'Cancelled') THEN
    v_is_valid_transition := true;
  ELSIF v_current_status = 'Shipped' AND p_new_status = 'Delivered' THEN
    v_is_valid_transition := true;
  ELSIF v_current_status = 'Delivered' AND p_new_status = 'Refunded' THEN
    v_is_valid_transition := true;
  END IF;

  -- Financial Coherence Guard: If order is Paid, standard admin status change cannot blindly cancel without refund
  IF p_new_status = 'Cancelled' AND v_order.payment_status = 'Paid' AND v_current_status IN ('Confirmed', 'Processing', 'Packed') THEN
    RETURN jsonb_build_object('success', false, 'error', 'Cannot cancel a paid order without processing a refund first. Use the refund workflow.');
  END IF;

  -- Disallow Shipped or Delivered -> Cancelled completely
  IF p_new_status = 'Cancelled' AND v_current_status IN ('Shipped', 'Delivered', 'Cancelled', 'Refunded') THEN
    RETURN jsonb_build_object('success', false, 'error', format('Cannot transition from %s to Cancelled', v_current_status));
  END IF;

  IF NOT v_is_valid_transition THEN
    RETURN jsonb_build_object('success', false, 'error', format('Invalid status transition from %s to %s', v_current_status, p_new_status));
  END IF;

  -- 4. Update order status
  UPDATE orders
  SET 
    status = p_new_status,
    updated_at = NOW()
  WHERE id = p_order_id;

  -- 5. Record status history
  INSERT INTO order_status_history (order_id, from_status, to_status, changed_by)
  VALUES (p_order_id, v_current_status, p_new_status, auth.uid());

  RETURN jsonb_build_object('success', true, 'order_id', p_order_id, 'status', p_new_status);
END;
$$;

-- 2. Trusted Refund & Stock Restoration RPC (Service Role only)
CREATE OR REPLACE FUNCTION public.finalize_refunded_order(
  p_order_id TEXT,
  p_razorpay_refund_id TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_order RECORD;
  v_item RECORD;
BEGIN
  -- Lock order row
  SELECT * INTO v_order FROM orders WHERE id = p_order_id FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Order not found');
  END IF;

  IF v_order.payment_status = 'Refunded' THEN
    RETURN jsonb_build_object('success', true, 'message', 'Order already refunded');
  END IF;

  IF v_order.payment_status != 'Paid' THEN
    RETURN jsonb_build_object('success', false, 'error', 'Only paid orders can be refunded');
  END IF;

  -- Cannot refund if already shipped or delivered unless specific return policy applies
  IF v_order.status IN ('Shipped', 'Delivered') THEN
    RETURN jsonb_build_object('success', false, 'error', 'Cannot refund an order that has already been shipped or delivered without a return inspection.');
  END IF;

  -- Atomically restore stock for unshipped items
  FOR v_item IN SELECT * FROM order_items WHERE order_id = p_order_id LOOP
    IF v_item.product_id IS NOT NULL THEN
      UPDATE products
      SET stock = stock + v_item.quantity
      WHERE id = v_item.product_id;
    END IF;
  END LOOP;

  -- Update payment status to Refunded and order status to Cancelled/Refunded
  UPDATE orders
  SET 
    payment_status = 'Refunded',
    status = 'Cancelled',
    updated_at = NOW()
  WHERE id = p_order_id;

  -- Record status history
  INSERT INTO order_status_history (order_id, from_status, to_status, changed_by)
  VALUES (p_order_id, v_order.status, 'Cancelled', auth.uid());

  RETURN jsonb_build_object('success', true, 'order_id', p_order_id, 'refund_id', p_razorpay_refund_id);
END;
$$;

-- Secure grants for RPCs
REVOKE EXECUTE ON FUNCTION public.finalize_refunded_order(TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.finalize_refunded_order(TEXT, TEXT) TO service_role;

GRANT EXECUTE ON FUNCTION public.admin_update_order_status(TEXT, order_status) TO authenticated, service_role;
