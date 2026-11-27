import { ProductReview } from '../../types';
import { initialReviews } from '../mockData';
import { supabase, SUPABASE_CONFIGURED } from '../../lib/supabase';

class ReviewRepository {
  private getStorage(): ProductReview[] {
    try {
      const saved = localStorage.getItem('nova_reviews');
      return saved ? JSON.parse(saved) : initialReviews;
    } catch {
      return initialReviews;
    }
  }

  private saveStorage(reviews: ProductReview[]): void {
    try {
      localStorage.setItem('nova_reviews', JSON.stringify(reviews));
    } catch (e) {
      console.error('Failed to save reviews', e);
    }
  }

  getAllReviews(): ProductReview[] {
    return this.getStorage();
  }

  getReviewsForProduct(productId: string): ProductReview[] {
    const reviews = this.getStorage();
    return reviews.filter(r => r.productId === productId);
  }

  async getReviewsForProductAsync(productId: string): Promise<ProductReview[]> {
    if (!SUPABASE_CONFIGURED || !supabase) {
      return this.getReviewsForProduct(productId);
    }

    try {
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .eq('product_id', productId)
        .order('created_at', { ascending: false });

      if (error || !data) {
        return this.getReviewsForProduct(productId);
      }

      return data.map((r: any) => ({
        id: r.id,
        productId: r.product_id,
        userName: r.user_name || 'Verified Customer',
        rating: r.rating,
        title: r.title,
        comment: r.comment,
        date: new Date(r.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        verifiedPurchase: r.verified_purchase || false,
        helpfulCount: r.helpful_count || 0
      }));
    } catch {
      return this.getReviewsForProduct(productId);
    }
  }

  getReviewSummary(productId: string) {
    const reviews = this.getReviewsForProduct(productId);
    const totalCount = reviews.length;
    if (totalCount === 0) {
      return { averageRating: 0, totalCount: 0, ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } };
    }
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    const averageRating = Number((sum / totalCount).toFixed(1));
    const ratingDistribution: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach(r => {
      if (ratingDistribution[r.rating] !== undefined) {
        ratingDistribution[r.rating]++;
      }
    });
    return { averageRating, totalCount, ratingDistribution };
  }

  getReviewById(reviewId: string): ProductReview | null {
    const reviews = this.getStorage();
    return reviews.find(r => r.id === reviewId) || null;
  }

  createReview(reviewData: Omit<ProductReview, 'id' | 'date' | 'helpfulCount'>): ProductReview {
    const reviews = this.getStorage();
    const newReview: ProductReview = {
      ...reviewData,
      id: `rev-${Date.now()}`,
      date: 'Just now',
      helpfulCount: 0
    };
    const updated = [newReview, ...reviews];
    this.saveStorage(updated);
    return newReview;
  }

  voteHelpful(reviewId: string): void {
    const reviews = this.getStorage();
    const updated = reviews.map(r => (r.id === reviewId ? { ...r, helpfulCount: r.helpfulCount + 1 } : r));
    this.saveStorage(updated);
  }

  deleteReview(reviewId: string): boolean {
    const reviews = this.getStorage();
    const filtered = reviews.filter(r => r.id !== reviewId);
    if (filtered.length === reviews.length) return false;
    this.saveStorage(filtered);
    return true;
  }
}

export const reviewRepository = new ReviewRepository();
