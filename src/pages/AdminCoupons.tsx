import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { AdminSidebar } from '../components/admin/AdminSidebar';
import { Plus, Trash2 } from 'lucide-react';

export const AdminCoupons: React.FC = () => {
  const { coupons, addCoupon, deleteCoupon } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [code, setCode] = useState('');
  const [value, setValue] = useState(500);
  const [minOrder, setMinOrder] = useState(3000);

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code) return;
    addCoupon({
      code: code.toUpperCase(),
      discountType: 'fixed',
      value: Number(value),
      minOrderAmount: Number(minOrder),
      expiryDate: '31 Dec 2026',
      usageLimit: 500,
      usedCount: 0,
      active: true
    });
    setIsModalOpen(false);
    setCode('');
  };

  return (
    <div className="flex min-h-screen bg-neutral-100 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100">
      <AdminSidebar activeTab="coupons" />

      <main className="flex-1 p-8 overflow-y-auto space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Coupon Management</h1>
            <p className="text-sm text-neutral-500 mt-1">Active promotional discounts and vouchers</p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 px-5 py-3 rounded-xl text-sm font-semibold shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Create Coupon</span>
          </button>
        </div>

        <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden shadow-sm">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-neutral-400 bg-neutral-50 dark:bg-neutral-800/50 border-b border-neutral-200 dark:border-neutral-800">
              <tr>
                <th className="p-4">Code</th>
                <th className="p-4">Discount</th>
                <th className="p-4">Min. Order</th>
                <th className="p-4">Expiry</th>
                <th className="p-4">Used Count</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {coupons.map(c => (
                <tr key={c.code} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/30">
                  <td className="p-4 font-mono font-bold text-amber-600">{c.code}</td>
                  <td className="p-4 font-semibold">{c.discountType === 'fixed' ? `₹${c.value}` : `${c.value}%`}</td>
                  <td className="p-4">₹{c.minOrderAmount.toLocaleString()}</td>
                  <td className="p-4">{c.expiryDate}</td>
                  <td className="p-4">{c.usedCount} times</td>
                  <td className="p-4 text-right">
                    <button onClick={() => deleteCoupon(c.code)} className="p-2 text-neutral-400 hover:text-red-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white dark:bg-neutral-900 rounded-3xl p-8 border border-neutral-200 dark:border-neutral-800 space-y-6 shadow-2xl">
              <h3 className="text-xl font-bold">Create Coupon</h3>
              <form onSubmit={handleCreateCoupon} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">Coupon Code</label>
                  <input type="text" required value={code} onChange={e => setCode(e.target.value)} placeholder="e.g. FESTIVE1000" className="w-full bg-neutral-50 dark:bg-neutral-800 border rounded-xl px-4 py-2.5 text-sm uppercase" />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">Discount Value (₹)</label>
                  <input type="number" required value={value} onChange={e => setValue(Number(e.target.value))} className="w-full bg-neutral-50 dark:bg-neutral-800 border rounded-xl px-4 py-2.5 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">Minimum Order Amount (₹)</label>
                  <input type="number" required value={minOrder} onChange={e => setMinOrder(Number(e.target.value))} className="w-full bg-neutral-50 dark:bg-neutral-800 border rounded-xl px-4 py-2.5 text-sm" />
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl border text-sm">Cancel</button>
                  <button type="submit" className="bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 px-6 py-2.5 rounded-xl text-sm font-semibold">Save Coupon</button>
                </div>
              </form>
            </div>
          </div>
        )}

      </main>
    </div>
  );
};
