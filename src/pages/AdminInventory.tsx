import React from 'react';
import { useStore } from '../context/StoreContext';
import { AdminSidebar } from '../components/admin/AdminSidebar';

export const AdminInventory: React.FC = () => {
  const { products } = useStore();

  return (
    <div className="flex min-h-screen bg-neutral-100 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100">
      <AdminSidebar activeTab="inventory" />

      <main className="flex-1 p-8 overflow-y-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Inventory Control</h1>
          <p className="text-sm text-neutral-500 mt-1">Stock levels and SKU thresholds</p>
        </div>

        <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden shadow-sm">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-neutral-400 bg-neutral-50 dark:bg-neutral-800/50 border-b border-neutral-200 dark:border-neutral-800">
              <tr>
                <th className="p-4">SKU</th>
                <th className="p-4">Product</th>
                <th className="p-4">Stock</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {products.map(p => (
                <tr key={p.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/30">
                  <td className="p-4 font-mono">{p.sku}</td>
                  <td className="p-4 font-semibold">{p.name}</td>
                  <td className="p-4 font-bold">{p.stock} units</td>
                  <td className="p-4">
                    {p.stock === 0 ? (
                      <span className="bg-red-100 text-red-600 px-2.5 py-1 rounded-full text-xs font-bold">Out of Stock</span>
                    ) : p.stock <= 5 ? (
                      <span className="bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full text-xs font-bold">Low Stock</span>
                    ) : (
                      <span className="bg-green-100 text-green-700 px-2.5 py-1 rounded-full text-xs font-bold">Healthy</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </main>
    </div>
  );
};
