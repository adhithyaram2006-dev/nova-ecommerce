import { z } from 'zod';
import { checkoutSchema } from './checkoutSchemas';

export const orderItemSchema = z.object({
  productId: z.string().min(1),
  name: z.string().min(1),
  price: z.number().positive(),
  quantity: z.number().int().positive(),
  image: z.string(),
  variantSummary: z.string().optional()
});

export const orderSchema = z.object({
  customerName: z.string().min(2),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(10),
  items: z.array(orderItemSchema).min(1, { message: 'Order must contain at least one item.' }),
  subtotal: z.number().nonnegative(),
  shippingFee: z.number().nonnegative(),
  discount: z.number().nonnegative(),
  total: z.number().positive(),
  shippingAddress: checkoutSchema,
  paymentMethod: z.string().min(1)
});

export type OrderPayloadData = z.infer<typeof orderSchema>;
