import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Package, MapPin, User, ChevronRight, Check, LogOut, ShieldCheck } from 'lucide-react';

export const AccountPage: React.FC = () => {
  const { orders, wishlist, addresses, addAddress, deleteAddress, showToast } = useStore();
  const { user, profile, signOut, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'orders' | 'addresses' | 'profile'>('orders');
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);

  // New address form state
  const [newTitle, setNewTitle] = useState('HOME');
  const [newFirst, setNewFirst] = useState(profile?.fullName?.split(' ')[0] || 'Customer');
  const [newLast, setNewLast] = useState(profile?.fullName?.split(' ')[1] || '');
  const [newLine1, setNewLine1] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newState, setNewState] = useState('');
  const [newPin, setNewPin] = useState('');
  const [newPhone, setNewPhone] = useState(profile?.phone || '');
  const [isAddingAddr, setIsAddingAddr] = useState(false);

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLine1 || !newCity || !newPin) return;
    addAddress({
      title: newTitle,
      firstName: newFirst,
      lastName: newLast,
      addressLine1: newLine1,
      city: newCity,
      state: newState,
      pincode: newPin,
      phone: newPhone
    });
    setIsAddingAddr(false);
    setNewLine1('');
    showToast('✓ Address saved successfully');
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Greeting Banner */}
      <div className="bg-neutral-900 text-white rounded-3xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <span className="text-xs uppercase tracking-widest text-amber-400 font-semibold">
              {isAdmin ? 'Administrator Account' : 'Customer Account'}
            </span>
            <span className="bg-white/10 text-white text-[10px] font-mono px-2.5 py-0.5 rounded-full uppercase">
              {profile?.role || 'customer'}
            </span>
          </div>
          <h1 className="text-3xl font-bold">Hello, {profile?.fullName || user?.email || 'Valued Customer'}</h1>
          <p className="text-sm text-neutral-400">{user?.email || 'user@nova.store'} {profile?.phone ? `• ${profile.phone}` : ''}</p>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex gap-3 text-center font-mono text-xs">
            <div className="bg-neutral-800 px-4 py-3 rounded-xl">
              <span className="block text-lg font-bold text-white">{orders.length}</span>
              <span className="text-neutral-400">Orders</span>
            </div>
            <div className="bg-neutral-800 px-4 py-3 rounded-xl">
              <span className="block text-lg font-bold text-white">{wishlist.length}</span>
              <span className="text-neutral-400">Wishlist</span>
            </div>
            <div className="bg-neutral-800 px-4 py-3 rounded-xl">
              <span className="block text-lg font-bold text-white">{addresses.length}</span>
              <span className="text-neutral-400">Addresses</span>
            </div>
          </div>

          <button
            onClick={handleSignOut}
            className="p-3 bg-neutral-800 hover:bg-red-950/50 hover:text-red-400 text-neutral-300 rounded-xl transition-colors"
            title="Sign Out"
            aria-label="Sign Out"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>

      {isAdmin && (
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-6 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            <div>
              <h4 className="font-bold text-neutral-900 dark:text-neutral-100 text-sm">Administrator Access Granted</h4>
              <p className="text-xs text-neutral-600 dark:text-neutral-400">You are logged in with admin privileges.</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/admin')}
            className="bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 px-5 py-2.5 rounded-xl text-sm font-semibold"
          >
            Open Admin Dashboard
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-4 overflow-x-auto">
        {[
          { id: 'orders', label: 'My Orders', icon: Package },
          { id: 'addresses', label: 'Addresses', icon: MapPin },
          { id: 'profile', label: 'Profile & Security', icon: User },
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id as any); setSelectedOrder(null); }}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-all shrink-0 ${activeTab === tab.id ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-sm' : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200'}`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {activeTab === 'orders' && !selectedOrder && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-neutral-900 dark:text-neutral-100">Order History</h3>
            {orders.length === 0 ? (
              <p className="text-neutral-500 py-10">No orders placed yet.</p>
            ) : (
              orders.map(order => (
                <div key={order.id} className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-sm">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-base text-neutral-900 dark:text-neutral-100">Order #{order.id}</span>
                      <span className="bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs font-bold px-2.5 py-1 rounded-full">
                        {order.status}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-500">Placed on {order.createdAt} • {order.items.length} items</p>
                    <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">₹{order.total.toLocaleString()}</p>
                  </div>

                  <button
                    onClick={() => setSelectedOrder(order)}
                    className="px-5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 text-sm font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2"
                  >
                    <span>View Details</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* Order Detail View */}
        {selectedOrder && (
          <div className="space-y-8 bg-white dark:bg-neutral-900 p-8 rounded-3xl border border-neutral-200 dark:border-neutral-800 shadow-sm animate-fade-in">
            <div className="flex justify-between items-center pb-6 border-b border-neutral-200 dark:border-neutral-800">
              <div>
                <h3 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">Order #{selectedOrder.id}</h3>
                <p className="text-xs text-neutral-500 mt-1">Placed on {selectedOrder.createdAt}</p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-sm font-semibold text-neutral-900 dark:text-white underline"
              >
                ← Back to Orders
              </button>
            </div>

            {/* Timeline */}
            <div className="space-y-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Shipment Timeline</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-medium">
                <div className="p-4 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 text-green-700 dark:text-green-400 flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  <span>Confirmed</span>
                </div>
                <div className="p-4 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 text-green-700 dark:text-green-400 flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  <span>Packed</span>
                </div>
                <div className={`p-4 rounded-xl border flex items-center gap-2 ${['Shipped', 'Delivered'].includes(selectedOrder.status) ? 'bg-green-50 dark:bg-green-900/20 border-green-200 text-green-700' : 'bg-neutral-100 border-neutral-200 text-neutral-400'}`}>
                  <Check className="w-4 h-4" />
                  <span>Shipped</span>
                </div>
                <div className={`p-4 rounded-xl border flex items-center gap-2 ${selectedOrder.status === 'Delivered' ? 'bg-green-50 dark:bg-green-900/20 border-green-200 text-green-700' : 'bg-neutral-100 border-neutral-200 text-neutral-400'}`}>
                  <Check className="w-4 h-4" />
                  <span>Delivered</span>
                </div>
              </div>
            </div>

            {/* Items */}
            <div className="space-y-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Order Items</h4>
              <div className="space-y-3">
                {selectedOrder.items.map((item: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between p-4 rounded-xl border border-neutral-200 dark:border-neutral-800">
                    <div className="flex items-center gap-4">
                      <img src={item.image} alt="" className="w-14 h-14 object-cover rounded-lg bg-neutral-100" />
                      <div>
                        <h5 className="font-semibold text-neutral-900 dark:text-neutral-100">{item.name}</h5>
                        <p className="text-xs text-neutral-500">Qty: {item.quantity} {item.variantSummary ? `• ${item.variantSummary}` : ''}</p>
                      </div>
                    </div>
                    <span className="font-bold text-neutral-900 dark:text-neutral-100">₹{(item.price * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-neutral-200 dark:border-neutral-800 text-sm">
              <div>
                <h5 className="font-semibold text-neutral-900 dark:text-neutral-100 mb-1">Shipping Address</h5>
                <p className="text-neutral-500">
                  {selectedOrder.shippingAddress.firstName} {selectedOrder.shippingAddress.lastName}<br />
                  {selectedOrder.shippingAddress.addressLine1}, {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} - {selectedOrder.shippingAddress.pincode}
                </p>
              </div>
              <div>
                <h5 className="font-semibold text-neutral-900 dark:text-neutral-100 mb-1">Payment Method</h5>
                <p className="text-neutral-500">{selectedOrder.paymentMethod} (Paid)</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'addresses' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-neutral-900 dark:text-neutral-100">Saved Addresses</h3>
              <button
                onClick={() => setIsAddingAddr(!isAddingAddr)}
                className="bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 px-5 py-2.5 rounded-xl text-sm font-semibold"
              >
                {isAddingAddr ? 'Cancel' : '+ Add Address'}
              </button>
            </div>

            {isAddingAddr && (
              <form onSubmit={handleSaveAddress} className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4 shadow-sm animate-fade-in">
                <h4 className="font-bold text-neutral-900 dark:text-neutral-100">Add New Address</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">Title</label>
                    <input type="text" value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="HOME / WORK" className="w-full bg-neutral-50 dark:bg-neutral-800 border rounded-xl px-4 py-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">Phone</label>
                    <input type="text" value={newPhone} onChange={e => setNewPhone(e.target.value)} placeholder="+91 ..." className="w-full bg-neutral-50 dark:bg-neutral-800 border rounded-xl px-4 py-2.5 text-sm" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">Address Line 1</label>
                  <input type="text" required value={newLine1} onChange={e => setNewLine1(e.target.value)} placeholder="Street address" className="w-full bg-neutral-50 dark:bg-neutral-800 border rounded-xl px-4 py-2.5 text-sm" />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <input type="text" required value={newCity} onChange={e => setNewCity(e.target.value)} placeholder="City" className="bg-neutral-50 dark:bg-neutral-800 border rounded-xl px-4 py-2.5 text-sm" />
                  <input type="text" required value={newState} onChange={e => setNewState(e.target.value)} placeholder="State" className="bg-neutral-50 dark:bg-neutral-800 border rounded-xl px-4 py-2.5 text-sm" />
                  <input type="text" required value={newPin} onChange={e => setNewPin(e.target.value)} placeholder="PIN Code" className="bg-neutral-50 dark:bg-neutral-800 border rounded-xl px-4 py-2.5 text-sm" />
                </div>
                <button type="submit" className="bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 px-6 py-2.5 rounded-xl text-sm font-medium">Save Address</button>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {addresses.map(addr => (
                <div key={addr.id} className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 space-y-3 shadow-sm">
                  <div className="flex justify-between items-center">
                    <span className="bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 text-xs font-bold px-3 py-1 rounded-full uppercase">{addr.title}</span>
                    <button onClick={() => deleteAddress(addr.id)} className="text-xs text-red-500 font-medium hover:underline">Delete</button>
                  </div>
                  <h4 className="font-semibold text-neutral-900 dark:text-neutral-100">{addr.firstName} {addr.lastName}</h4>
                  <p className="text-sm text-neutral-500 leading-relaxed">
                    {addr.addressLine1}<br />
                    {addr.city}, {addr.state} - {addr.pincode}<br />
                    Phone: {addr.phone}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="max-w-xl space-y-6 bg-white dark:bg-neutral-900 p-8 rounded-3xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
            <h3 className="text-xl font-bold text-neutral-900 dark:text-neutral-100">Personal Information</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">Full Name</label>
                <input type="text" defaultValue={profile?.fullName || ''} className="w-full bg-neutral-50 dark:bg-neutral-800 border rounded-xl px-4 py-2.5 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">Email Address</label>
                <input type="email" disabled value={user?.email || 'user@nova.store'} className="w-full bg-neutral-100 dark:bg-neutral-800 border rounded-xl px-4 py-2.5 text-sm text-neutral-500 cursor-not-allowed" />
                <span className="text-[10px] text-neutral-400 mt-1 block">Email is managed by Supabase Auth and cannot be directly modified here.</span>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">Account Role (Database Authoritative)</label>
                <input type="text" disabled value={profile?.role || 'customer'} className="w-full bg-neutral-100 dark:bg-neutral-800 border rounded-xl px-4 py-2.5 text-sm font-mono text-neutral-500 cursor-not-allowed uppercase" />
              </div>
              <button onClick={() => showToast('✓ Profile updated successfully')} className="bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 px-6 py-3 rounded-xl text-sm font-semibold">
                Save Changes
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
