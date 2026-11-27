import React from 'react';
import { useNavigate } from 'react-router-dom';

export const Footer: React.FC = () => {
  const navigate = useNavigate();

  return (
    <footer className="bg-neutral-900 text-neutral-400 dark:bg-neutral-950 border-t border-[var(--border-color)] pt-16 pb-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 pb-12 border-b border-neutral-800">
          
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-4">
            <span className="text-2xl font-bold tracking-widest text-white">NOVA</span>
            <p className="text-sm text-neutral-400 max-w-sm leading-relaxed">
              "Technology, refined." Discover thoughtfully designed devices built for the way you live, work and create.
            </p>
            <div className="pt-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-3">Accepted Payments</p>
              <div className="flex flex-wrap gap-2 text-xs font-mono text-neutral-300">
                <span className="bg-neutral-800 px-2.5 py-1 rounded">UPI</span>
                <span className="bg-neutral-800 px-2.5 py-1 rounded">Visa</span>
                <span className="bg-neutral-800 px-2.5 py-1 rounded">Mastercard</span>
                <span className="bg-neutral-800 px-2.5 py-1 rounded">RuPay</span>
              </div>
            </div>
          </div>

          {/* Shop */}
          <div className="space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">Shop</h4>
            <ul className="space-y-2.5 text-sm">
              <li><button onClick={() => navigate('/shop')} className="hover:text-white transition-colors">All Products</button></li>
              <li><button onClick={() => navigate('/shop/new')} className="hover:text-white transition-colors">New Arrivals</button></li>
              <li><button onClick={() => navigate('/shop/bestseller')} className="hover:text-white transition-colors">Best Sellers</button></li>
              <li><button onClick={() => navigate('/shop/deals')} className="hover:text-white transition-colors">Deals</button></li>
            </ul>
          </div>

          {/* Help */}
          <div className="space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">Help</h4>
            <ul className="space-y-2.5 text-sm">
              <li><button onClick={() => navigate('/contact')} className="hover:text-white transition-colors">Contact</button></li>
              <li><button onClick={() => navigate('/shipping-policy')} className="hover:text-white transition-colors">Shipping</button></li>
              <li><button onClick={() => navigate('/return-policy')} className="hover:text-white transition-colors">Returns</button></li>
              <li><button onClick={() => navigate('/help')} className="hover:text-white transition-colors">Warranty</button></li>
              <li><button onClick={() => navigate('/help')} className="hover:text-white transition-colors">FAQ</button></li>
            </ul>
          </div>

          {/* Company */}
          <div className="space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">Company</h4>
            <ul className="space-y-2.5 text-sm">
              <li><button onClick={() => navigate('/about')} className="hover:text-white transition-colors">About</button></li>
              <li><button onClick={() => navigate('/about')} className="hover:text-white transition-colors">Careers</button></li>
              <li><button onClick={() => navigate('/privacy')} className="hover:text-white transition-colors">Privacy</button></li>
              <li><button onClick={() => navigate('/terms')} className="hover:text-white transition-colors">Terms</button></li>
            </ul>
          </div>

        </div>

        {/* Social & Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-500 gap-4">
          <p>© 2026 NOVA Technologies Inc. All rights reserved.</p>
          <div className="flex gap-6">
            <span className="hover:text-white transition-colors cursor-pointer" onClick={() => navigate('/')}>Instagram</span>
            <span className="hover:text-white transition-colors cursor-pointer" onClick={() => navigate('/')}>YouTube</span>
            <span className="hover:text-white transition-colors cursor-pointer" onClick={() => navigate('/')}>X</span>
            <span className="hover:text-white transition-colors cursor-pointer" onClick={() => navigate('/')}>LinkedIn</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
