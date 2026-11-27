import { z } from 'zod';

export const checkoutSchema = z.object({
  fullName: z.string().min(2, { message: 'Please enter your full name.' }),
  email: z.string().email({ message: 'Please enter a valid email address.' }),
  phone: z.string().regex(/^[0-9\s-+]{10,15}$/, { message: 'Please enter a valid 10-digit phone number.' }),
  addressLine1: z.string().min(3, { message: 'Please enter your street address.' }),
  addressLine2: z.string().optional(),
  city: z.string().min(2, { message: 'Please enter your city.' }),
  state: z.string().min(2, { message: 'Please enter your state.' }),
  pincode: z.string().regex(/^[0-9]{6}$/, { message: 'Please enter a valid 6-digit postal code.' }),
  paymentMethod: z.string().min(1, { message: 'Please select a payment method.' })
});

export type CheckoutFormData = z.infer<typeof checkoutSchema>;
