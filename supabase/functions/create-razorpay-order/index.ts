// @ts-nocheck
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing authorization header' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? Deno.env.get('VITE_SUPABASE_URL') ?? '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? Deno.env.get('VITE_SUPABASE_ANON_KEY') ?? '';
    const razorpayKeyId = Deno.env.get('RAZORPAY_KEY_ID') ?? '';
    const razorpayKeySecret = Deno.env.get('RAZORPAY_KEY_SECRET') ?? '';

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized user' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const body = await req.json();
    const { items, couponCode, addressId, shippingMethod = 'standard' } = body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return new Response(JSON.stringify({ error: 'Invalid or empty cart items' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    // 1. Fetch authoritative products from DB
    let subtotal = 0;
    const verifiedItems = [];

    for (const item of items) {
      if (!item.productId || !item.quantity || item.quantity <= 0) {
        return new Response(JSON.stringify({ error: 'Invalid product ID or quantity' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }

      const { data: product, error: prodErr } = await supabase
        .from('products')
        .select('*')
        .eq('id', item.productId)
        .single();

      if (prodErr || !product) {
        return new Response(JSON.stringify({ error: `Product not found: ${item.productId}` }), { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }

      if (product.stock < item.quantity) {
        return new Response(JSON.stringify({ error: `Insufficient stock for ${product.name}` }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }

      const unitPrice = Number(product.price);
      subtotal += unitPrice * item.quantity;

      // Fetch primary image
      const { data: imgs } = await supabase
        .from('product_images')
        .select('image_url')
        .eq('product_id', product.id)
        .order('sort_order', { ascending: true })
        .limit(1);

      const imageUrl = imgs && imgs.length > 0 ? imgs[0].image_url : 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80';

      verifiedItems.push({
        product_id: product.id,
        name: product.name,
        unit_price: unitPrice,
        quantity: item.quantity,
        image: imageUrl
      });
    }

    // 2. Shipping fee calculation
    let shippingFee = subtotal >= 2999 ? 0 : 199;
    if (shippingMethod === 'express') {
      shippingFee = 149;
    }

    // 3. Coupon validation & discount calculation
    let discount = 0;

    if (couponCode) {
      const { data: coupon, error: couponErr } = await supabase
        .from('coupons')
        .select('*')
        .eq('code', couponCode.toUpperCase())
        .eq('active', true)
        .single();

      if (coupon && !couponErr) {
        if (subtotal >= Number(coupon.min_order_amount || 0)) {
          if (coupon.discount_type === 'fixed') {
            discount = Number(coupon.value);
          } else {
            discount = Math.round((subtotal * Number(coupon.value)) / 100);
          }
        }
      }
    }

    const total = Math.max(0, subtotal + shippingFee - discount);

    // 4. Verify Address ownership if provided
    let shippingAddress = { title: 'HOME', firstName: 'Customer', lastName: '', addressLine1: 'Standard Address', city: 'City', state: 'State', pincode: '605001', phone: '+91 98765 43210' };
    if (addressId) {
      const { data: addr } = await supabase
        .from('addresses')
        .select('*')
        .eq('id', addressId)
        .eq('user_id', user.id)
        .single();

      if (addr) {
        shippingAddress = {
          title: addr.title,
          firstName: addr.first_name,
          lastName: addr.last_name,
          addressLine1: addr.address_line_1,
          city: addr.city,
          state: addr.state,
          pincode: addr.pincode,
          phone: addr.phone
        };
      }
    }

    // 5. Create Pending NOVA Order
    const orderId = `NVA-${Math.floor(100000 + Math.random() * 900000)}`;
    const customerEmail = user.email || 'customer@nova.store';
    const customerName = user.user_metadata?.full_name || 'NOVA Customer';
    const customerPhone = shippingAddress.phone;

    const { error: orderInsErr } = await supabase.from('orders').insert({
      id: orderId,
      user_id: user.id,
      customer_name: customerName,
      customer_email: customerEmail,
      customer_phone: customerPhone,
      subtotal,
      shipping_fee: shippingFee,
      discount,
      total,
      status: 'Pending',
      payment_status: 'Pending',
      payment_method: 'Razorpay',
      shipping_address: shippingAddress
    });

    if (orderInsErr) {
      throw new Error(`Failed to create pending order: ${orderInsErr.message}`);
    }

    // Insert order items
    const orderItemsRows = verifiedItems.map(vi => ({
      order_id: orderId,
      product_id: vi.product_id,
      name: vi.name,
      unit_price: vi.unit_price,
      quantity: vi.quantity,
      image: vi.image
    }));

    const { error: itemsInsErr } = await supabase.from('order_items').insert(orderItemsRows);
    if (itemsInsErr) {
      throw new Error(`Failed to create order items: ${itemsInsErr.message}`);
    }

    // 6. Create Razorpay Order
    let razorpayOrderId = `rpay_mock_${orderId}`;
    if (razorpayKeyId && razorpayKeySecret) {
      const rpayRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Basic ' + btoa(`${razorpayKeyId}:${razorpayKeySecret}`)
        },
        body: JSON.stringify({
          amount: Math.round(total * 100), // paise
          currency: 'INR',
          receipt: orderId,
          notes: { nova_order_id: orderId }
        })
      });

      const rpayData = await rpayRes.json();
      if (rpayRes.ok && rpayData.id) {
        razorpayOrderId = rpayData.id;
      }
    }

    // Save razorpay_order_id on order
    await supabase.from('orders').update({ razorpay_order_id: razorpayOrderId }).eq('id', orderId);

    return new Response(
      JSON.stringify({
        orderId,
        razorpayOrderId,
        amount: Math.round(total * 100),
        currency: 'INR',
        keyId: razorpayKeyId || 'rzp_test_mockkey'
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message || 'Internal server error' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
