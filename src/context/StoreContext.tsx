import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, CartItem, Order, Customer, Coupon, ProductReview, Address } from '../types';
import { ProductConfiguration } from '../types/productCustomization';
import { productRepository, reviewRepository, orderRepository, customerRepository, couponRepository } from '../data/repositories';
import { cartRepository } from '../data/repositories/cartRepository';
import { wishlistRepository } from '../data/repositories/wishlistRepository';
import { addressRepository } from '../data/repositories/addressRepository';
import { useAuth } from './AuthContext';
import { SUPABASE_CONFIGURED } from '../lib/supabase';

interface ToastMessage {
  id: string;
  message: string;
  type?: 'success' | 'info' | 'error';
}

interface StoreContextType {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  cart: CartItem[];
  addToCart: (
    product: Product,
    quantity?: number,
    selectedColor?: string,
    selectedVariant?: Record<string, string>,
    configuration?: ProductConfiguration
  ) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  cartSubtotal: number;
  shippingFee: number;
  discount: number;
  appliedCoupon: Coupon | null;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  cartTotal: number;

  wishlist: string[]; // product IDs
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;

  orders: Order[];
  createOrder: (orderData: Omit<Order, 'id' | 'createdAt' | 'status'>) => Order;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;

  customers: Customer[];
  coupons: Coupon[];
  addCoupon: (coupon: Coupon) => void;
  deleteCoupon: (code: string) => void;

  reviews: ProductReview[];
  addReview: (review: Omit<ProductReview, 'id' | 'date' | 'helpfulCount'>) => void;
  voteHelpful: (reviewId: string) => void;

  // UI Drawer/Modal state
  isMiniCartOpen: boolean;
  setIsMiniCartOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  isMobileFilterOpen: boolean;
  setIsMobileFilterOpen: (open: boolean) => void;

  theme: 'light' | 'dark' | 'system';
  setTheme: (theme: 'light' | 'dark' | 'system') => void;

  toast: ToastMessage | null;
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;

  // Admin Product Actions
  addProduct: (product: Omit<Product, 'id' | 'slug'>) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;

  // Saved Addresses
  addresses: Address[];
  addAddress: (address: Omit<Address, 'id'>) => void;
  deleteAddress: (id: string) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('nova_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('nova_wishlist');
      return saved ? JSON.parse(saved) : ['nova-air-pro', 'nova-watch-s'];
    } catch {
      return ['nova-air-pro', 'nova-watch-s'];
    }
  });

  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>(() => customerRepository.getCustomers());
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);

  // UI Drawer/Modal state
  const [isMiniCartOpen, setIsMiniCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('light');
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Load initial products and reviews async when Supabase is configured
  useEffect(() => {
    async function loadInitialData() {
      try {
        const fetchedProducts = await productRepository.getProductsAsync();
        setProducts(fetchedProducts);
      } catch (err) {
        console.error('Failed to load products from Supabase:', err);
        setProducts(productRepository.getProducts());
      }

      try {
        const fetchedCoupons = await couponRepository.getCouponsAsync();
        setCoupons(fetchedCoupons);
      } catch {
        setCoupons(couponRepository.getCoupons());
      }

      try {
        const fetchedOrders = await orderRepository.getOrdersAsync();
        setOrders(fetchedOrders);
      } catch {
        setOrders(orderRepository.getOrders());
      }
    }
    loadInitialData();
  }, []);

  // Sync cart & wishlist & addresses when user changes
  useEffect(() => {
    async function syncUserData() {
      if (SUPABASE_CONFIGURED && user?.id) {
        try {
          const remoteCart = await cartRepository.getCartItems(user.id);
          if (remoteCart.length > 0) {
            setCart(remoteCart);
          }
        } catch (e) {
          console.error('Failed to load remote cart:', e);
        }

        try {
          const remoteWishlist = await wishlistRepository.getWishlist(user.id);
          if (remoteWishlist.length > 0) {
            setWishlist(remoteWishlist);
          }
        } catch (e) {
          console.error('Failed to load remote wishlist:', e);
        }

        try {
          const remoteAddresses = await addressRepository.getAddresses(user.id);
          if (remoteAddresses.length > 0) {
            setAddresses(remoteAddresses);
          }
        } catch (e) {
          console.error('Failed to load remote addresses:', e);
        }
      }
    }
    syncUserData();
  }, [user?.id]);

  useEffect(() => {
    try {
      localStorage.setItem('nova_cart', JSON.stringify(cart));
    } catch (e) {
      console.error(e);
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('nova_wishlist', JSON.stringify(wishlist));
    } catch (e) {
      console.error(e);
    }
  }, [wishlist]);

  // Handle Theme class on root
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      root.classList.add('dark');
      root.style.setProperty('--bg-color', '#0A0A0A');
      root.style.setProperty('--text-color', '#FAFAFA');
    } else {
      root.classList.remove('dark');
      root.style.setProperty('--bg-color', '#FAFAF9');
      root.style.setProperty('--text-color', '#111111');
    }
  }, [theme]);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToast({ id, message, type });
    setTimeout(() => {
      setToast(prev => prev?.id === id ? null : prev);
    }, 3500);
  };

  const addToCart = async (
    product: Product,
    quantity = 1,
    selectedColor?: string,
    selectedVariant?: Record<string, string>,
    configuration?: ProductConfiguration
  ) => {
    const configKey = configuration?.summary?.signature
      ? `-${configuration.summary.signature}`
      : '';
    const cartItemId = `${product.id}-${selectedColor || 'default'}-${JSON.stringify(selectedVariant || {})}${configKey}`;
    const resolvedUnitPrice =
      configuration?.summary?.priceBreakdown?.finalPrice ?? product.price;

    let newItem: CartItem | null = null;
    setCart(prev => {
      const existingIndex = prev.findIndex(item => item.id === cartItemId);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        newItem = updated[existingIndex];
        return updated;
      } else {
        newItem = {
          id: cartItemId,
          productId: product.id,
          product,
          selectedColor: selectedColor || product.colors[0]?.name,
          selectedVariant,
          configuration,
          quantity,
          price: resolvedUnitPrice
        };
        return [...prev, newItem];
      }
    });

    if (SUPABASE_CONFIGURED && user?.id && newItem) {
      try {
        await cartRepository.saveCartItem(user.id, newItem);
      } catch (e) {
        console.error('Failed to sync cart item to Supabase:', e);
      }
    }

    showToast(`✓ ${product.name} added to cart`);
    setIsMiniCartOpen(true);
  };

  const removeFromCart = async (cartItemId: string) => {
    setCart(prev => prev.filter(item => item.id !== cartItemId));
    if (SUPABASE_CONFIGURED && user?.id) {
      try {
        await cartRepository.removeCartItem(user.id, cartItemId);
      } catch (e) {
        console.error('Failed to remove cart item from Supabase:', e);
      }
    }
    showToast('Item removed from cart', 'info');
  };

  const updateCartQuantity = async (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    let targetItem: CartItem | undefined;
    setCart(prev => {
      const updated = prev.map(item => {
        if (item.id === cartItemId) {
          const nextItem = { ...item, quantity };
          targetItem = nextItem;
          return nextItem;
        }
        return item;
      });
      return updated;
    });

    if (SUPABASE_CONFIGURED && user?.id && targetItem) {
      try {
        await cartRepository.saveCartItem(user.id, targetItem);
      } catch (e) {
        console.error('Failed to update cart quantity in Supabase:', e);
      }
    }
  };

  const clearCart = async () => {
    setCart([]);
    if (SUPABASE_CONFIGURED && user?.id) {
      try {
        await cartRepository.clearCart(user.id);
      } catch (e) {
        console.error('Failed to clear cart in Supabase:', e);
      }
    }
  };

  const toggleWishlist = async (productId: string) => {
    const exists = wishlist.includes(productId);
    setWishlist(prev => {
      if (exists) {
        showToast('Removed from wishlist', 'info');
        return prev.filter(id => id !== productId);
      } else {
        showToast('♥ Added to wishlist');
        return [...prev, productId];
      }
    });

    if (SUPABASE_CONFIGURED && user?.id) {
      try {
        if (exists) {
          await wishlistRepository.removeWishlistItem(user.id, productId);
        } else {
          await wishlistRepository.addWishlistItem(user.id, productId);
        }
      } catch (e) {
        console.error('Failed to sync wishlist to Supabase:', e);
      }
    }
  };

  const isInWishlist = (productId: string) => wishlist.includes(productId);

  const cartSubtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shippingFee = cartSubtotal >= 2999 || cart.length === 0 ? 0 : 199;

  let discount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.discountType === 'fixed') {
      discount = appliedCoupon.value;
    } else {
      discount = Math.round((cartSubtotal * appliedCoupon.value) / 100);
    }
  }

  const cartTotal = Math.max(0, cartSubtotal + shippingFee - discount);

  const applyCoupon = (code: string) => {
    const res = couponRepository.validateCoupon(code, cartSubtotal);
    if (!res.valid) {
      return { success: false, message: res.message };
    }
    const found = couponRepository.getCouponByCode(code);
    if (found) {
      setAppliedCoupon(found);
      showToast(`✓ ${found.code} applied successfully!`);
    }
    return { success: true, message: res.message };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    showToast('Promo code removed', 'info');
  };

  const createOrder = (orderData: Omit<Order, 'id' | 'createdAt' | 'status'>) => {
    const newOrder = orderRepository.createOrder(orderData);
    setOrders(orderRepository.getOrders());
    clearCart();
    return newOrder;
  };

  const updateOrderStatus = async (orderId: string, status: Order['status']) => {
    try {
      await orderRepository.updateOrderStatusAsync(orderId, status);
      const updatedOrders = await orderRepository.getOrdersAsync();
      setOrders(updatedOrders);
      showToast(`✓ Order status updated to ${status}`);
    } catch (err: any) {
      showToast(err.message || 'Failed to update order status', 'error');
    }
  };

  const addCoupon = (coupon: Coupon) => {
    couponRepository.createCoupon(coupon);
    setCoupons(couponRepository.getCoupons());
    showToast(`✓ Coupon ${coupon.code} created`);
  };

  const deleteCoupon = (code: string) => {
    couponRepository.deleteCoupon(code);
    setCoupons(couponRepository.getCoupons());
    showToast('Coupon deleted', 'info');
  };

  const addReview = (reviewData: Omit<ProductReview, 'id' | 'date' | 'helpfulCount'>) => {
    reviewRepository.createReview(reviewData);
    setReviews(reviewRepository.getAllReviews());
    showToast('✓ Review submitted successfully');
  };

  const voteHelpful = (reviewId: string) => {
    reviewRepository.voteHelpful(reviewId);
    setReviews(reviewRepository.getAllReviews());
  };

  const addProduct = (productData: Omit<Product, 'id' | 'slug'>) => {
    try {
      productRepository.createProduct(productData);
      setProducts(productRepository.getProducts());
      showToast('✓ Product created successfully');
    } catch (err: any) {
      showToast(err.message || 'Failed to create product', 'error');
    }
  };

  const updateProduct = (updatedProduct: Product) => {
    productRepository.updateProduct(updatedProduct);
    setProducts(productRepository.getProducts());
    showToast('✓ Product updated successfully');
  };

  const deleteProduct = (productId: string) => {
    productRepository.deleteProduct(productId);
    setProducts(productRepository.getProducts());
    showToast('Product deleted', 'info');
  };

  const addAddress = async (addressData: Omit<Address, 'id'>) => {
    if (SUPABASE_CONFIGURED && user?.id) {
      try {
        const newAddr = await addressRepository.createAddress(user.id, addressData);
        setAddresses(prev => [...prev, newAddr]);
        showToast('✓ Address saved successfully');
        return;
      } catch (e: any) {
        showToast(e.message || 'Failed to save address', 'error');
      }
    }
    // Local fallback
    const id = `addr-${Date.now()}`;
    const newAddr: Address = { id, ...addressData };
    setAddresses(prev => [...prev, newAddr]);
    showToast('✓ Address saved successfully');
  };

  const deleteAddress = async (id: string) => {
    if (SUPABASE_CONFIGURED && user?.id) {
      try {
        await addressRepository.deleteAddress(user.id, id);
      } catch (e) {
        console.error('Failed to delete address from Supabase:', e);
      }
    }
    setAddresses(prev => prev.filter(a => a.id !== id));
    showToast('Address deleted', 'info');
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        setProducts,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        cartSubtotal,
        shippingFee,
        discount,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        cartTotal,
        wishlist,
        toggleWishlist,
        isInWishlist,
        orders,
        createOrder,
        updateOrderStatus,
        customers,
        coupons,
        addCoupon,
        deleteCoupon,
        reviews,
        addReview,
        voteHelpful,
        isMiniCartOpen,
        setIsMiniCartOpen,
        isSearchOpen,
        setIsSearchOpen,
        isMobileFilterOpen,
        setIsMobileFilterOpen,
        theme,
        setTheme,
        toast,
        showToast,
        addProduct,
        updateProduct,
        deleteProduct,
        addresses,
        addAddress,
        deleteAddress
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
