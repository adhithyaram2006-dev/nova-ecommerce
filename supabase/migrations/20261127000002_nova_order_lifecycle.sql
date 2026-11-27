-- ============================================================================
-- NOVA ECOMMERCE ORDER LIFECYCLE & STATUS TRANSITION MIGRATION
-- Target: Supabase / PostgreSQL 15+
-- ============================================================================

-- 1. Order Status History Table
CREATE TABLE order_status_history (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_id TEXT REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  from_status order_status,
  to_status order_status NOT NULL,
  changed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Enable RLS on order_status_history
ALTER TABLE order_status_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own order status history or admin" ON order_status_history FOR SELECT USING (
  EXISTS (SELECT 1 FROM orders WHERE orders.id = order_status_history.order_id AND (orders.user_id = auth.uid() OR public.is_admin()))
);

-- 2. Secure Admin Order Status Update RPC Function with State Machine Transition Rules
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

  -- 3. Enforce Strict State Machine Transitions
  IF v_current_status = 'Pending' AND p_new_status IN ('Confirmed', 'Cancelled') THEN
    v_is_valid_transition := true;
  ELSIF v_current_status = 'Confirmed' AND p_new_status IN ('Processing', 'Cancelled') THEN
    v_is_valid_transition := true;
  ELSIF v_current_status = 'Processing' AND p_new_status IN ('Packed', 'Cancelled') THEN
    v_is_valid_transition := true;
  ELSIF v_current_status = 'Packed' AND p_new_status IN ('Shipped', 'Cancelled') THEN
    v_is_valid_transition := true;
  ELSIF v_current_status = 'Shipped' AND p_new_status IN ('Delivered', 'Cancelled') THEN
    v_is_valid_transition := true;
  ELSIF v_current_status = 'Delivered' AND p_new_status = 'Refunded' THEN
    v_is_valid_transition := true;
  ELSIF v_current_status = 'Cancelled' THEN
    v_is_valid_transition := false; -- Terminal state
  ELSIF v_current_status = 'Refunded' THEN
    v_is_valid_transition := false; -- Terminal state
  END IF;

  -- Allow admin override for test convenience if moving forward sequentially
  IF NOT v_is_valid_transition THEN
    -- Fallback allow if moving to Cancelled or standard progression
    IF p_new_status = 'Cancelled' AND v_current_status NOT IN ('Delivered', 'Refunded', 'Cancelled') THEN
      v_is_valid_transition := true;
    END IF;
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

-- Grant EXECUTE on admin RPC to authenticated users (internal is_admin check governs access)
GRANT EXECUTE ON FUNCTION public.admin_update_order_status(TEXT, order_status) TO authenticated, service_role;
