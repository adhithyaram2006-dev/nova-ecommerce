-- ============================================================================
-- NOVA ECOMMERCE ADDITIONAL APIs & FEATURES MIGRATION
-- Target: Supabase / PostgreSQL 15+
-- ============================================================================

-- 1. Contact Messages Table & RLS
CREATE TABLE IF NOT EXISTS contact_messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT DEFAULT 'Unread' NOT NULL CHECK (status IN ('Unread', 'Read', 'Resolved')),
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert contact messages" ON contact_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can manage contact messages" ON contact_messages FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 2. Newsletter Subscribers Table & RLS
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  subscribed_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can subscribe to newsletter" ON newsletter_subscribers FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can view subscribers" ON newsletter_subscribers FOR SELECT USING (public.is_admin());

-- 3. Inventory Audit Log & Admin Adjust Inventory RPC
CREATE TABLE IF NOT EXISTS inventory_audit_log (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  product_id TEXT REFERENCES products(id) ON DELETE CASCADE NOT NULL,
  admin_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  quantity_delta INT NOT NULL,
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE inventory_audit_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view inventory audit logs" ON inventory_audit_log FOR SELECT USING (public.is_admin());

CREATE OR REPLACE FUNCTION public.admin_adjust_inventory(
  p_product_id TEXT,
  p_quantity_delta INT,
  p_reason TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_new_stock INT;
BEGIN
  IF NOT public.is_admin() THEN
    RETURN jsonb_build_object('success', false, 'error', 'Unauthorized: Admin privileges required');
  END IF;

  UPDATE products
  SET stock = stock + p_quantity_delta,
      updated_at = NOW()
  WHERE id = p_product_id AND (stock + p_quantity_delta) >= 0
  RETURNING stock INTO v_new_stock;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Product not found or resulting stock would be negative');
  END IF;

  INSERT INTO inventory_audit_log (product_id, admin_id, quantity_delta, reason)
  VALUES (p_product_id, auth.uid(), p_quantity_delta, p_reason);

  RETURN jsonb_build_object('success', true, 'product_id', p_product_id, 'new_stock', v_new_stock);
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_adjust_inventory(TEXT, INT, TEXT) TO authenticated, service_role;

-- 4. Admin Dashboard Stats RPC
CREATE OR REPLACE FUNCTION public.get_admin_dashboard_stats()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_total_revenue NUMERIC(12,2);
  v_total_orders INT;
  v_pending_orders INT;
  v_total_customers INT;
  v_total_products INT;
  v_low_stock_products INT;
  v_recent_orders JSONB;
BEGIN
  IF NOT public.is_admin() THEN
    RETURN jsonb_build_object('success', false, 'error', 'Unauthorized: Admin privileges required');
  END IF;

  SELECT COALESCE(SUM(total), 0) INTO v_total_revenue FROM orders WHERE payment_status = 'Paid';
  SELECT COUNT(*) INTO v_total_orders FROM orders;
  SELECT COUNT(*) INTO v_pending_orders FROM orders WHERE status = 'Pending' OR status = 'Confirmed';
  SELECT COUNT(*) INTO v_total_customers FROM profiles WHERE role = 'customer';
  SELECT COUNT(*) INTO v_total_products FROM products;
  SELECT COUNT(*) INTO v_low_stock_products FROM products WHERE stock <= 5;

  SELECT COALESCE(jsonb_agg(to_jsonb(o)), '[]'::jsonb) INTO v_recent_orders
  FROM (
    SELECT id, customer_name, customer_email, total, status, payment_status, created_at
    FROM orders
    ORDER BY created_at DESC
    LIMIT 10
  ) o;

  RETURN jsonb_build_object(
    'success', true,
    'total_revenue', v_total_revenue,
    'total_orders', v_total_orders,
    'pending_orders', v_pending_orders,
    'total_customers', v_total_customers,
    'total_products', v_total_products,
    'low_stock_products', v_low_stock_products,
    'recent_orders', v_recent_orders
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_admin_dashboard_stats() TO authenticated, service_role;
