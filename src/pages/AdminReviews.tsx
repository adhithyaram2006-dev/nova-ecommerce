import React from 'react';
import { useStore } from '../context/StoreContext';
import { AdminSidebar } from '../components/admin/AdminSidebar';
import { Star, Trash2 } from 'lucide-react';

export const AdminReviews: React.FC = () => {
  const { reviews } = useStore();

  return (
    <div className="flex min-h-screen bg-neutral-100 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100">
      <AdminSidebar activeTab="reviews" />

      <main className="flex-1 p-8 overflow-y-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Review Moderation</h1>
          <p className="text-sm text-neutral-500 mt-1">Customer feedback and ratings moderation</p>
        </div>

        <div className="space-y-4">
          {reviews.map(rev => (
            <div key={rev.id} className="bg-white dark:bg-neutral-900 p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 flex justify-between items-start shadow-sm">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="font-bold">{rev.userName}</span>
                  <span className="text-xs text-neutral-400">• {rev.date}</span>
                </div>
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-neutral-300'}`} />
                  ))}
                </div>
                <h4 className="font-semibold">{rev.title}</h4>
                <p className="text-sm text-neutral-600 dark:text-neutral-400">{rev.comment}</p>
              </div>

              <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-bold px-3 py-1 rounded-full">
                Approved
              </span>
            </div>
          ))}
        </div>

      </main>
    </div>
  );
};
