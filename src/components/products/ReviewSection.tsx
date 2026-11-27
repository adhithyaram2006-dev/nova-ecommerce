import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Star, ThumbsUp, MessageSquarePlus } from 'lucide-react';
import { reviewSchema } from '../../validation/schemas';

interface ReviewSectionProps {
  productId: string;
  rating: number;
  reviewCount: number;
}

export const ReviewSection: React.FC<ReviewSectionProps> = ({ productId, rating, reviewCount }) => {
  const { reviews, voteHelpful, addReview, showToast } = useStore();
  const [filterRating, setFilterRating] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newComment, setNewComment] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [newAuthor, setNewAuthor] = useState('');

  const productReviews = reviews.filter(r => r.productId === productId);
  const filteredReviews = filterRating
    ? productReviews.filter(r => r.rating === filterRating)
    : productReviews;

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    const result = reviewSchema.safeParse({
      productId,
      userName: newAuthor,
      rating: newRating,
      title: newTitle,
      comment: newComment,
      verifiedPurchase: true
    });

    if (!result.success) {
      showToast(result.error.issues[0].message, 'error');
      return;
    }

    addReview({
      productId,
      userName: newAuthor,
      rating: newRating,
      title: newTitle,
      comment: newComment,
      verifiedPurchase: true
    });
    setIsModalOpen(false);
    setNewAuthor('');
    setNewTitle('');
    setNewComment('');
  };

  return (
    <div className="mt-16 pt-12 border-t border-neutral-200 dark:border-neutral-800">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-10">
        <div>
          <h2 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">Customer Reviews</h2>
          <div className="flex items-center gap-3 mt-2">
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-5 h-5 ${i < Math.floor(rating) ? 'fill-amber-400 text-amber-400' : 'text-neutral-300 dark:text-neutral-700'}`}
                />
              ))}
            </div>
            <span className="text-lg font-bold text-neutral-900 dark:text-neutral-100">{rating}</span>
            <span className="text-neutral-500 text-sm">({reviewCount} reviews)</span>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 px-5 py-3 rounded-xl text-sm font-medium hover:opacity-90 transition-opacity"
        >
          <MessageSquarePlus className="w-4 h-4" />
          <span>Write a Review</span>
        </button>
      </div>

      {/* Filter Chips */}
      <div className="flex flex-wrap gap-2 mb-8">
        <button
          onClick={() => setFilterRating(null)}
          className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${filterRating === null ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900' : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200'}`}
        >
          All ({productReviews.length})
        </button>
        {[5, 4, 3, 2, 1].map((star) => (
          <button
            key={star}
            onClick={() => setFilterRating(star)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${filterRating === star ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900' : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200'}`}
          >
            {star} Star
          </button>
        ))}
      </div>

      {/* Review List */}
      <div className="space-y-6">
        {filteredReviews.map((rev) => (
          <div key={rev.id} className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-full bg-neutral-200 dark:bg-neutral-700 flex items-center justify-center font-bold text-xs text-neutral-700 dark:text-neutral-200">
                  {rev.userName.charAt(0)}
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">{rev.userName}</h4>
                  <p className="text-xs text-neutral-500">{rev.date}</p>
                </div>
              </div>
              {rev.verifiedPurchase && (
                <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-[10px] font-bold px-2.5 py-1 rounded-full">
                  Verified Purchase
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-neutral-300 dark:text-neutral-700'}`}
                />
              ))}
            </div>

            <h5 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">{rev.title}</h5>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">{rev.comment}</p>

            <div className="pt-2 flex items-center justify-between text-xs text-neutral-500 border-t border-neutral-100 dark:border-neutral-800">
              <span>Was this review helpful?</span>
              <button
                onClick={() => voteHelpful(rev.id)}
                className="flex items-center gap-1.5 hover:text-neutral-900 dark:hover:text-white transition-colors"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>({rev.helpfulCount})</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Write Review Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-lg bg-white dark:bg-neutral-900 rounded-2xl shadow-2xl border border-neutral-200 dark:border-neutral-800 p-6 space-y-6">
            <h3 className="text-xl font-bold text-neutral-900 dark:text-neutral-100">Write a Review</h3>
            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">Your Name</label>
                <input
                  type="text"
                  required
                  value={newAuthor}
                  onChange={(e) => setNewAuthor(e.target.value)}
                  placeholder="e.g. Aditya Ram"
                  className="w-full bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-xl px-4 py-2.5 text-sm text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-neutral-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">Rating</label>
                <select
                  value={newRating}
                  onChange={(e) => setNewRating(Number(e.target.value))}
                  className="w-full bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-xl px-4 py-2.5 text-sm text-neutral-900 dark:text-neutral-100 focus:outline-none"
                >
                  <option value={5}>★★★★★ (5 Stars)</option>
                  <option value={4}>★★★★☆ (4 Stars)</option>
                  <option value={3}>★★★☆☆ (3 Stars)</option>
                  <option value={2}>★★☆☆☆ (2 Stars)</option>
                  <option value={1}>★☆☆☆☆ (1 Star)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">Review Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Exceptional build and battery"
                  className="w-full bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-xl px-4 py-2.5 text-sm text-neutral-900 dark:text-neutral-100 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">Detailed Comment</label>
                <textarea
                  required
                  rows={4}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Share your experience with the product..."
                  className="w-full bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-xl p-4 text-sm text-neutral-900 dark:text-neutral-100 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 text-sm font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 text-sm font-medium hover:opacity-95"
                >
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
