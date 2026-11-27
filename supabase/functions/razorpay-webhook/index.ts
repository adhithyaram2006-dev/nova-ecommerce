// @ts-nocheck
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { crypto } from 'https://deno.land/std@0.168.0/crypto/mod.ts';
import { encode } from 'https://deno.land/std@0.168.0/encoding/hex.ts';

async function verifyWebhookSignature(rawBody: string, signature: string, secret: string): Promise<boolean> {
  try {
    const encoder = new TextEncoder();
    const keyData = encoder.encode(secret);
    const messageData = encoder.encode(rawBody);

    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      keyData,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );

    const signatureBuffer = await crypto.subtle.sign('HMAC', cryptoKey, messageData);
    const signatureHex = new TextDecoder().decode(encode(new Uint8Array(signatureBuffer)));

    return signatureHex === signature;
  } catch {
    return false;
  }
}

serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  try {
    const signature = req.headers.get('x-razorpay-signature');
    const rawBody = await req.text();

    const webhookSecret = Deno.env.get('RAZORPAY_WEBHOOK_SECRET') ?? '';
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? Deno.env.get('VITE_SUPABASE_URL') ?? '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

    if (webhookSecret && signature) {
      const isValid = await verifyWebhookSignature(rawBody, signature, webhookSecret);
      if (!isValid) {
        return new Response(JSON.stringify({ error: 'Invalid webhook signature' }), { status: 400 });
      }
    }

    const event = JSON.parse(rawBody);
    if (event.event === 'payment.captured') {
      const paymentEntity = event.payload.payment.entity;
      const razorpayOrderId = paymentEntity.order_id;
      const razorpayPaymentId = paymentEntity.id;

      const supabase = createClient(supabaseUrl, supabaseServiceKey);

      // Find NOVA order by razorpay_order_id
      const { data: order } = await supabase
        .from('orders')
        .select('id, payment_status')
        .eq('razorpay_order_id', razorpayOrderId)
        .single();

      if (order && order.payment_status !== 'Paid') {
        await supabase.rpc('finalize_paid_order', {
          p_order_id: order.id,
          p_razorpay_payment_id: razorpayPaymentId,
          p_razorpay_signature: signature || 'webhook_sig'
        });
      }
    }

    return new Response(JSON.stringify({ status: 'ok' }), { headers: { 'Content-Type': 'application/json' } });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
});
