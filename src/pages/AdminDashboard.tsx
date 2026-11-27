import React from 'react';
import { useStore } from '../context/StoreContext';
import { AdminSidebar } from '../components/admin/AdminSidebar';
import { DollarSign, ShoppingCart, Users, Package, AlertTriangle } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { products, orders, customers, updateOrderStatus } = useStore();

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const lowStockProducts = products.filter(p => p.stock <= 5);

  return (
    <div className="flex min-h-screen bg-neutral-100 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100">
      <AdminSidebar activeTab="dashboard" />

      <main className="flex-1 p-8 overflow-y-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Dashboard Overview</h1>
          <p className="text-sm text-neutral-500 mt-1">Real-time enterprise metrics and store performance</p>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-neutral-900 p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-2">
            <div className="flex justify-between items-center text-neutral-500">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Revenue</span>
              <DollarSign className="w-5 h-5 text-green-600" />
            </div>
            <h3 className="text-2xl font-bold">₹{totalRevenue.toLocaleString()}</h3>
            <p className="text-xs text-green-600 font-medium">+12.4% from last month</p>
          </div>

          <div className="bg-white dark:bg-neutral-900 p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-2">
            <div className="flex justify-between items-center text-neutral-500">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Orders</span>
              <ShoppingCart className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="text-2xl font-bold">{orders.length}</h3>
            <p className="text-xs text-blue-600 font-medium">+8 new today</p>
          </div>

          <div className="bg-white dark:bg-neutral-900 p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-2">
            <div className="flex justify-between items-center text-neutral-500">
              <span className="text-xs font-semibold uppercase tracking-wider">Customers</span>
              <Users className="w-5 h-5 text-purple-600" />
            </div>
            <h3 className="text-2xl font-bold">{customers.length}</h3>
            <p className="text-xs text-neutral-500">Active accounts</p>
          </div>

          <div className="bg-white dark:bg-neutral-900 p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-2">
            <div className="flex justify-between items-center text-neutral-500">
              <span className="text-xs font-semibold uppercase tracking-wider">Products</span>
              <Package className="w-5 h-5 text-amber-600" />
            </div>
            <h3 className="text-2xl font-bold">{products.length}</h3>
            <p className="text-xs text-neutral-500">Across 6 categories</p>
          </div>
        </div>

        {/* Recent Orders & Low Stock */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Recent Orders */}
          <div className="lg:col-span-2 bg-white dark:bg-neutral-900 p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-4">
            <h3 className="text-lg font-bold">Recent Orders</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-neutral-400 uppercase border-b border-neutral-200 dark:border-neutral-800">
                  <tr>
                    <th className="py-3">Order ID</th>
                    <th className="py-3">Customer</th>
                    <th className="py-3">Total</th>
                    <th className="py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                  {orders.slice(0, 5).map(order => (
                    <tr key={order.id}>
                      <td className="py-3 font-mono font-semibold">#{order.id}</td>
                      <td className="py-3">{order.customerName}</td>
                      <td className="py-3 font-semibold">₹{order.total.toLocaleString()}</td>
                      <td className="py-3">
                        <span className="bg-neutral-100 dark:bg-neutral-800 px-2.5 py-1 rounded-full text-xs font-semibold">
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Low Stock Alerts */}
          <div className="bg-white dark:bg-neutral-900 p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              <h3 className="text-lg font-bold">Low Stock Warning</h3>
            </div>
            <div className="space-y-3">
              {lowStockProducts.map(p => (
                <div key={p.id} className="flex items-center justify-between p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-800">
                  <div>
                    <h4 className="text-sm font-semibold">{p.name}</h4>
                    <p className="text-xs text-neutral-500">SKU: {p.sku}</p>
                  </div>
                  <span className="bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-xs font-bold px-2.5 py-1 rounded-full">
                    Only {p.stock} left
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </main>
    </div>
  );
};
