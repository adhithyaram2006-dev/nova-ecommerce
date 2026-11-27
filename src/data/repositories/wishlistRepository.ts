import { supabase, SUPABASE_CONFIGURED } from '../../lib/supabase';

class WishlistRepository {
  async getWishlist(userId: string): Promise<string[]> {
    if (!SUPABASE_CONFIGURED || !supabase) return [];

    const { data, error } = await supabase
      .from('wishlists')
      .select('product_id')
      .eq('user_id', userId);

    if (error) {
      throw new Error(`Failed to load wishlist: ${error.message}`);
    }

    return (data || []).map((w: any) => w.product_id);
  }

  async addWishlistItem(userId: string, productId: string): Promise<void> {
    if (!SUPABASE_CONFIGURED || !supabase) return;

    const { error } = await supabase
      .from('wishlists')
      .upsert({ user_id: userId, product_id: productId }, { onConflict: 'user_id,product_id' });

    if (error) {
      throw new Error(`Failed to add to wishlist: ${error.message}`);
    }
  }

  async removeWishlistItem(userId: string, productId: string): Promise<void> {
    if (!SUPABASE_CONFIGURED || !supabase) return;

    const { error } = await supabase
      .from('wishlists')
      .delete()
      .eq('user_id', userId)
      .eq('product_id', productId);

    if (error) {
      throw new Error(`Failed to remove from wishlist: ${error.message}`);
    }
  }
}

export const wishlistRepository = new WishlistRepository();
