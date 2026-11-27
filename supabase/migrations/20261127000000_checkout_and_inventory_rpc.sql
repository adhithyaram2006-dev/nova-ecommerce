-- ============================================================================
-- NOVA CHECKOUT & ATOMIC INVENTORY MIGRATION
-- Target: Supabase / PostgreSQL 15+
-- ============================================================================

-- Ensure payment_status and order_status columns exist correctly on orders table
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'razorpay_order_id') THEN
    ALTER TABLE orders ADD COLUMN razorpay_order_id TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'razorpay_payment_id') THEN
    ALTER TABLE orders ADD COLUMN razorpay_payment_id TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'payment_status') THEN
    ALTER TABLE orders ADD COLUMN payment_status payment_status DEFAULT 'Pending' NOT NULL;
  END IF;
END $$;

-- Atomic stock decrement function with race-condition protection
CREATE OR REPLACE FUNCTION public.decrement_product_stock(p_product_id TEXT, p_quantity INT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_current_stock INT;
BEGIN
  -- Lock the product row for update to prevent concurrent race conditions
  SELECT stock INTO v_current_stock
  FROM products
  WHERE id = p_product_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Product % not found', p_product_id;
  END IF;

  IF v_current_stock < p_quantity THEN
    RETURN FALSE; -- Insufficient stock
  END IF;

  UPDATE products
  SET stock = stock - p_quantity,
      updated_at = NOW()
  WHERE id = p_product_id;

  RETURN TRUE;
END;
$$;

-- Secure transactional pending order creation RPC
-- Validates stock, calculates authoritative totals, and creates order & order_items
CREATE OR REPLACE FUNCTION public.create_secure_order(
  p_user_id UUID,
  p_customer_name TEXT,
  p_customer_email TEXT,
  p_customer_phone TEXT,
  p_shipping_address JSONB,
  p_payment_method TEXT,
  p_items JSONB, -- Array of { productId, quantity }
  p_coupon_code TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_order_id TEXT;
  v_subtotal NUMERIC(10,2) := 0;
  v_shipping_fee NUMERIC(10,2) := 199.00;
  v_discount NUMERIC(10,2) := 0;
  v_total NUMERIC(10,2) := 0;
  v_item JSONB;
  v_product RECORD;
  v_unit_price NUMERIC(10,2);
  v_line_total NUMERIC(10,2);
  v_coupon RECORD;
  v_stock_ok BOOLEAN;
  v_item_count INT := 0;
BEGIN
  -- Generate unique secure order ID
  v_order_id := 'NVA-' || floor(random() * 90000 + 10000)::text;

  -- 1. Validate items and calculate subtotal using authoritative database prices
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_item_count := v_item_count + 1;
    IF v_item_count > 50 THEN
      RAISE EXCEPTION 'Too many items in checkout';
    END IF;

    SELECT * INTO v_product
    FROM products
    WHERE id = (v_item->>'productId')::text;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Product % not found', v_item->>'productId';
    END IF;

    IF v_product.stock < (v_item->>'quantity')::int THEN
      RAISE EXCEPTION 'Insufficient stock for product %', v_product.name;
    END IF;

    v_unit_price := v_product.price;
    v_line_total := v_unit_price * (v_item->>'quantity')::int;
    v_subtotal := v_subtotal + v_line_total;
  END IF;

  -- 2. Determine shipping fee
  IF v_subtotal >= 2999.00 OR jsonb_array_length(p_items) = 0 THEN
    v_shipping_fee := 0.00;
  END IF;

  -- 3. Validate and calculate coupon if supplied
  IF p_coupon_code IS NOT NULL AND p_coupon_code <> '' THEN
    SELECT * INTO v_coupon
    FROM coupons
    WHERE code ILIKE p_coupon_code AND active = true;

    IF FOUND THEN
      IF v_subtotal >= v_coupon.min_order_amount THEN
        IF v_coupon.discount_type = 'fixed' THEN
          v_discount := v_coupon.value;
        ELSE
          v_discount := round((v_subtotal * v_coupon.value) / 100, 2);
        END IF;
      END IF;
    END IF;
  END IF;

  -- Calculate grand total
  v_total := greatest(0.00, v_subtotal + v_shipping_fee - v_discount);

  -- 4. Create pending order record
  INSERT INTO orders (
    id,
    user_id,
    customer_name,
    customer_email,
    customer_phone,
    subtotal,
    shipping_fee,
    discount,
    total,
    status,
    payment_status,
    payment_method,
    shipping_address,
    created_at,
    updated_at
  ) VALUES (
    v_order_id,
    p_user_id,
    p_customer_name,
    p_customer_email,
    p_customer_phone,
    v_subtotal,
    v_shipping_fee,
    v_discount,
    v_total,
    'Pending',
    'Pending',
    p_payment_method,
    p_shipping_address,
    NOW(),
    NOW()
  );

  -- 5. Insert order items & atomically decrement stock
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    SELECT * INTO v_product
    FROM products
    WHERE id = (v_item->>'productId')::text;

    -- Atomically decrement stock
    SELECT public.decrement_product_stock(v_product.id, (v_item->>'quantity')::int) INTO v_stock_ok;
    IF NOT v_stock_ok THEN
      RAISE EXCEPTION 'Stock deduction failed for product %', v_product.name;
    END IF;

    INSERT INTO order_items (
      order_id,
      product_id,
      name,
      unit_price,
      quantity,
      image,
      variant_summary
    ) VALUES (
      v_order_id,
      v_product.id,
      v_product.name,
      v_product.price,
      (v_item->>'quantity')::int,
      v_product.images[1], -- Fallback image
      v_item->>'variantSummary'
    );
  END LOOP;

  RETURN json_build_object(
    'orderId', v_order_id,
    'subtotal', v_subtotal,
    'shippingFee', v_shipping_fee,
    'discount', v_discount,
    'total', v_total
  );
END;
$$;
