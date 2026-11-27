import { z } from 'zod';

export const reviewSchema = z.object({
  productId: z.string().min(1, { message: 'Product ID is required.' }),
  userName: z.string().min(2, { message: 'Please enter your name.' }),
  rating: z.number().int().min(1, { message: 'Rating must be at least 1 star.' }).max(5, { message: 'Rating cannot exceed 5 stars.' }),
  title: z.string().min(2, { message: 'Please enter a review title.' }),
  comment: z.string().min(5, { message: 'Please enter your review comment (minimum 5 characters).' }),
  verifiedPurchase: z.boolean().optional()
});

export type ReviewFormData = z.infer<typeof reviewSchema>;
