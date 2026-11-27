import { CartItem, Product } from '../../types';
import { supabase, SUPABASE_CONFIGURED } from '../../lib/supabase';
import { productRepository } from './productRepository';

class CartRepository {
  async getOrCreateCartId(userId: string): Promise<string> {
    if (!SUPABASE_CONFIGURED || !supabase) throw new Error('Supabase not configured');

    // Check existing cart
    const { data: existing, error: fetchErr } = await supabase
      .from('carts')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (existing) {
      return existing.id;
    }

    // Create new cart
    const { data: created, error: createErr } = await supabase
      .from('carts')
      .insert({ user_id: userId })
      .select('id')
      .single();

    if (createErr || !created) {
      throw new Error(`Failed to create cart: ${createErr?.message}`);
    }

    return created.id;
  }

  async getCartItems(userId: string): Promise<CartItem[]> {
    if (!SUPABASE_CONFIGURED || !supabase) return [];

    const cartId = await this.getOrCreateCartId(userId);
    const { data, error } = await supabase
      .from('cart_items')
      .select('*')
      .eq('cart_id', cartId);

    if (error) {
      throw new Error(`Failed to fetch cart items: ${error.message}`);
    }

    const items: CartItem[] = [];
    for (const item of (data || [])) {
      const product = await productRepository.getProductByIdAsync ? await productRepository.getProductByIdAsync(item.product_id) : productRepository.getProductById(item.product_id);
      if (product) {
        items.push({
          id: item.id,
          productId: item.product_id,
          product,
          selectedColor: item.selected_color || undefined,
          selectedVariant: item.selected_variant || undefined,
          quantity: item.quantity,
          price: Number(item.price)
        });
      }
    }
    return items;
  }

  async saveCartItem(userId: string, cartItem: CartItem): Promise<void> {
    if (!SUPABASE_CONFIGURED || !supabase) return;

    const cartId = await this.getOrCreateCartId(userId);
    const row = {
      id: cartItem.id,
      cart_id: cartId,
      product_id: cartItem.productId,
      quantity: cartItem.quantity,
      selected_color: cartItem.selectedColor || null,
      selected_variant: cartItem.selectedVariant || null,
      price: cartItem.price
    };

    const { error } = await supabase.from('cart_items').upsert(row);
    if (error) {
      throw new Error(`Failed to save cart item: ${error.message}`);
    }
  }

  async removeCartItem(userId: string, cartItemId: string): Promise<void> {
    if (!SUPABASE_CONFIGURED || !supabase) return;

    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('id', cartItemId);

    if (error) {
      throw new Error(`Failed to remove cart item: ${error.message}`);
    }
  }

  async clearCart(userId: string): Promise<void> {
    if (!SUPABASE_CONFIGURED || !supabase) return;

    const cartId = await this.getOrCreateCartId(userId);
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('cart_id', cartId);

    if (error) {
      throw new Error(`Failed to clear cart: ${error.message}`);
    }
  }
}

export const cartRepository = new CartRepository();
