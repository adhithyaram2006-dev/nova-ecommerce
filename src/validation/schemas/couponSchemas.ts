import { z } from 'zod';

export const couponSchema = z.object({
  code: z.string().min(2, { message: 'Coupon code must be at least 2 characters.' }).transform(val => val.toUpperCase()),
  discountType: z.enum(['percentage', 'fixed'], { message: 'Select a valid discount type.' }),
  value: z.number().positive({ message: 'Discount value must be positive.' }),
  minOrderAmount: z.number().nonnegative({ message: 'Minimum order amount cannot be negative.' }),
  expiryDate: z.string().min(1, { message: 'Expiry date is required.' }),
  usageLimit: z.number().int().positive({ message: 'Usage limit must be a positive integer.' }),
  usedCount: z.number().int().nonnegative().optional(),
  active: z.boolean()
});

export type CouponFormData = z.infer<typeof couponSchema>;
