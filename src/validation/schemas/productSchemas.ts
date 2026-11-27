import { z } from 'zod';

export const productSchema = z.object({
  name: z.string().min(2, { message: 'Product name must be at least 2 characters.' }),
  brand: z.string().min(1, { message: 'Brand is required.' }),
  category: z.string().min(1, { message: 'Category is required.' }),
  subcategory: z.string().min(1, { message: 'Subcategory is required.' }),
  price: z.number().positive({ message: 'Price must be greater than zero.' }),
  compareAtPrice: z.number().nonnegative().optional(),
  discountPercentage: z.number().min(0).max(100).optional(),
  description: z.string().min(10, { message: 'Description must be at least 10 characters.' }),
  shortDescription: z.string().min(5, { message: 'Short description is required.' }),
  stock: z.number().int().nonnegative({ message: 'Stock cannot be negative.' }),
  sku: z.string().min(2, { message: 'SKU is required.' }),
  images: z.array(z.string().url({ message: 'Must be valid image URLs.' })).min(1, { message: 'At least one image URL is required.' })
});

export type ProductFormData = z.infer<typeof productSchema>;
