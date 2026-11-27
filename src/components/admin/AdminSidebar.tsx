import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, Users, Database, Star, Tag, ArrowLeft } from 'lucide-react';

export const AdminSidebar: React.FC<{ activeTab: string }> = ({ activeTab }) => {
  const navigate = useNavigate();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, route: '/admin' },
    { id: 'products', label: 'Products', icon: Package, route: '/admin/products' },
    { id: 'orders', label: 'Orders', icon: ShoppingCart, route: '/admin/orders' },
    { id: 'customers', label: 'Customers', icon: Users, route: '/admin/customers' },
    { id: 'inventory', label: 'Inventory', icon: Database, route: '/admin/inventory' },
    { id: 'reviews', label: 'Reviews', icon: Star, route: '/admin/reviews' },
    { id: 'coupons', label: 'Coupons', icon: Tag, route: '/admin/coupons' },
  ];

  return (
    <aside className="w-64 bg-neutral-900 text-neutral-300 dark:bg-neutral-950 flex flex-col border-r border-neutral-800 shrink-0 min-h-screen">
      {/* Top Brand */}
      <div className="p-6 border-b border-neutral-800 flex items-center justify-between">
        <div>
          <span className="text-xl font-bold tracking-widest text-white">NOVA</span>
          <span className="text-[10px] text-amber-500 uppercase tracking-widest block font-mono">Admin Portal</span>
        </div>
        <button
          onClick={() => navigate('/')}
          className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white transition-colors"
          title="Return to Store"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Nav List */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => navigate(item.route)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${isActive ? 'bg-neutral-800 text-white shadow-sm' : 'hover:bg-neutral-800/50 hover:text-white text-neutral-400'}`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-neutral-800 text-xs text-neutral-500">
        NOVA v2.5 Enterprise
      </div>
    </aside>
  );
};
