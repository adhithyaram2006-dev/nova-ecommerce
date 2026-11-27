import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { AdminSidebar } from '../components/admin/AdminSidebar';
import { Plus, Search, Trash2, Edit } from 'lucide-react';

export const AdminProducts: React.FC = () => {
  const { products, addProduct, deleteProduct } = useStore();
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New product form
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Audio');
  const [price, setPrice] = useState(4999);
  const [compareAtPrice, setCompareAtPrice] = useState(6999);
  const [stock, setStock] = useState(20);
  const [image, setImage] = useState('https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80');

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase()));

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    addProduct({
      brand: 'NOVA',
      name,
      category,
      subcategory: 'General',
      price: Number(price),
      compareAtPrice: Number(compareAtPrice),
      discountPercentage: Math.round(((compareAtPrice - price) / compareAtPrice) * 100),
      rating: 4.5,
      reviewCount: 10,
      description: 'Newly added engineered product.',
      shortDescription: 'High quality lifestyle device.',
      images: [image],
      colors: [{ name: 'Matte Black', hex: '#111111' }],
      variants: [],
      stock: Number(stock),
      sku: `NVA-${Math.floor(1000 + Math.random() * 9000)}`,
      features: ['Precision engineered', 'Wireless connectivity'],
      specifications: [{ label: 'Warranty', value: '1 year' }],
      shippingInfo: 'Free shipping.',
      warranty: '1 Year Warranty.',
      tags: [category],
      isNew: true,
      isFeatured: false,
      isBestSeller: false,
      isOnSale: true
    });
    setIsModalOpen(false);
    setName('');
  };

  return (
    <div className="flex min-h-screen bg-neutral-100 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100">
      <AdminSidebar activeTab="products" />

      <main className="flex-1 p-8 overflow-y-auto space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Product Management</h1>
            <p className="text-sm text-neutral-500 mt-1">{products.length} catalog items</p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 px-5 py-3 rounded-xl text-sm font-semibold shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search catalog..."
            className="w-full bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none"
          />
        </div>

        {/* Table */}
        <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden shadow-sm">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-neutral-400 bg-neutral-50 dark:bg-neutral-800/50 border-b border-neutral-200 dark:border-neutral-800">
              <tr>
                <th className="p-4">Product</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {filtered.map(p => (
                <tr key={p.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/30">
                  <td className="p-4 flex items-center gap-3">
                    <img src={p.images[0]} alt="" className="w-12 h-12 object-cover rounded-lg bg-neutral-100" />
                    <div>
                      <h4 className="font-semibold">{p.name}</h4>
                      <p className="text-xs text-neutral-500 font-mono">SKU: {p.sku}</p>
                    </div>
                  </td>
                  <td className="p-4">{p.category}</td>
                  <td className="p-4 font-semibold">₹{p.price.toLocaleString()}</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${p.stock <= 5 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-700'}`}>
                      {p.stock} units
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button onClick={() => deleteProduct(p.id)} className="p-2 text-neutral-400 hover:text-red-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Add Product Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-white dark:bg-neutral-900 rounded-3xl p-8 border border-neutral-200 dark:border-neutral-800 space-y-6 shadow-2xl">
              <h3 className="text-xl font-bold">Add New Product</h3>
              <form onSubmit={handleCreateProduct} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">Product Name</label>
                  <input type="text" required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Nova Studio ANC" className="w-full bg-neutral-50 dark:bg-neutral-800 border rounded-xl px-4 py-2.5 text-sm" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">Category</label>
                    <select value={category} onChange={e => setCategory(e.target.value)} className="w-full bg-neutral-50 dark:bg-neutral-800 border rounded-xl px-4 py-2.5 text-sm">
                      <option value="Audio">Audio</option>
                      <option value="Mobile">Mobile</option>
                      <option value="Wearables">Wearables</option>
                      <option value="Computing">Computing</option>
                      <option value="Accessories">Accessories</option>
                      <option value="Smart Home">Smart Home</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">Stock Units</label>
                    <input type="number" required value={stock} onChange={e => setStock(Number(e.target.value))} className="w-full bg-neutral-50 dark:bg-neutral-800 border rounded-xl px-4 py-2.5 text-sm" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">Price (₹)</label>
                    <input type="number" required value={price} onChange={e => setPrice(Number(e.target.value))} className="w-full bg-neutral-50 dark:bg-neutral-800 border rounded-xl px-4 py-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">Compare Price (₹)</label>
                    <input type="number" required value={compareAtPrice} onChange={e => setCompareAtPrice(Number(e.target.value))} className="w-full bg-neutral-50 dark:bg-neutral-800 border rounded-xl px-4 py-2.5 text-sm" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">Image URL</label>
                  <input type="text" required value={image} onChange={e => setImage(e.target.value)} className="w-full bg-neutral-50 dark:bg-neutral-800 border rounded-xl px-4 py-2.5 text-sm" />
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl border text-sm">Cancel</button>
                  <button type="submit" className="bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 px-6 py-2.5 rounded-xl text-sm font-semibold">Create Product</button>
                </div>
              </form>
            </div>
          </div>
        )}

      </main>
    </div>
  );
};
