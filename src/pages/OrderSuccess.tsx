import React from 'react';
import { useStore } from '../context/StoreContext';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, Package } from 'lucide-react';

export const OrderSuccess: React.FC = () => {
  const { orders } = useStore();
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();

  const order = orders.find(o => o.id === id) || orders[0];

  return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-8 animate-fade-in">
      <div className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center mx-auto">
        <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
      </div>

      <div className="space-y-3">
        <span className="text-xs uppercase tracking-widest text-[var(--text-secondary)] font-semibold">Order Confirmed</span>
        <h1 className="text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
          Thank you, {order?.customerName || 'Aditya'}!
        </h1>
        <p className="text-[var(--text-secondary)] text-sm">
          Your order <span className="font-mono font-bold text-[var(--text-primary)]">#{order?.id || 'NVA-10482'}</span> has been successfully placed and is being prepared.
        </p>
      </div>

      <div className="p-6 rounded-2xl bg-[var(--surface-color)] border border-[var(--border-color)] text-left space-y-4 shadow-sm">
        <div className="flex justify-between items-center pb-4 border-b border-[var(--border-color)] text-sm">
          <span className="text-[var(--text-secondary)]">Estimated Delivery</span>
          <span className="font-bold text-[var(--text-primary)]">{order?.estimatedDelivery || '28 November 2026'}</span>
        </div>

        <div className="space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Ordered Items</h4>
          {order?.items.map((item, idx) => (
            <div key={idx} className="flex justify-between items-center text-sm">
              <span className="text-[var(--text-primary)]">{item.name} × {item.quantity}</span>
              <span className="font-semibold text-[var(--text-primary)]">₹{(item.price * item.quantity).toLocaleString()}</span>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-[var(--border-color)] flex justify-between text-base font-bold text-[var(--text-primary)]">
          <span>Total Paid</span>
          <span>₹{order?.total.toLocaleString()}</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
        <button
          onClick={() => navigate('/account')}
          className="bg-[var(--text-primary)] text-[var(--bg-color)] px-8 py-3.5 rounded-xl font-semibold hover:opacity-95 transition-opacity flex items-center justify-center gap-2 shadow-sm"
        >
          <Package className="w-4 h-4" />
          <span>Track Order</span>
        </button>
        <button
          onClick={() => navigate('/shop')}
          className="border border-[var(--border-color)] px-8 py-3.5 rounded-xl font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
};
