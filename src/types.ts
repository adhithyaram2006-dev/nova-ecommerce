import {
  ProductCustomizationSchema,
  ProductVisuals,
  ProductConfiguration
} from './types/productCustomization';

export interface ProductVariant {
  name: string; // e.g. "Color" or "Storage"
  options: {
    value: string;
    inStock: boolean;
    priceModifier?: number;
  }[];
}

export interface ProductReview {
  id: string;
  productId: string;
  userName: string;
  rating: number;
  title: string;
  comment: string;
  date: string;
  verifiedPurchase: boolean;
  helpfulCount: number;
  photos?: string[];
}

export interface ProductQuery {
  search?: string;
  category?: string;
  subcategory?: string;
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  availability?: 'in-stock' | 'out-of-stock' | 'all';
  brand?: string;
  color?: string;
  sort?: string;
  page?: number;
  pageSize?: number;
}

export interface Product {
  id: string;
  slug: string;
  brand: string;
  name: string;
  category: string;
  subcategory: string;
  price: number;
  compareAtPrice: number;
  discountPercentage: number;
  rating: number;
  reviewCount: number;
  description: string;
  shortDescription: string;
  images: string[];
  colors: { name: string; hex: string }[];
  variants: ProductVariant[];
  stock: number;
  sku: string;
  features: string[];
  specifications: { label: string; value: string }[];
  shippingInfo: string;
  warranty: string;
  tags: string[];
  isNew: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  isOnSale: boolean;
  customization?: ProductCustomizationSchema;
  visuals?: ProductVisuals;
}

export interface CartItem {
  id: string; // unique cart line id (productId + selected variant / configuration)
  productId: string;
  product: Product;
  selectedColor?: string;
  selectedVariant?: Record<string, string>;
  configuration?: ProductConfiguration;
  quantity: number;
  price: number;
}

export interface Address {
  id: string;
  title: string;
  firstName: string;
  lastName: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  isDefault?: boolean;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: {
    productId: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
    variantSummary?: string;
  }[];
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
  status: 'Pending' | 'Confirmed' | 'Processing' | 'Packed' | 'Shipped' | 'Delivered' | 'Cancelled' | 'Refunded';
  createdAt: string;
  estimatedDelivery?: string;
  shippingAddress: Address;
  paymentMethod: string;
}

export interface Coupon {
  code: string;
  discountType: 'percentage' | 'fixed';
  value: number;
  minOrderAmount: number;
  expiryDate: string;
  usageLimit: number;
  usedCount: number;
  active: boolean;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  ordersCount: number;
  totalSpent: number;
  lastOrderDate: string;
  status: 'Active' | 'Inactive';
}
