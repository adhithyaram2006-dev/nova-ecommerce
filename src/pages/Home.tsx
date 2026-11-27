import React from 'react';
import { useStore } from '../context/StoreContext';
import { useNavigate } from 'react-router-dom';
import { ProductCard } from '../components/products/ProductCard';
import { HeroShowroom } from '../components/home/HeroShowroom';
import { CategoryShowroom } from '../components/home/CategoryShowroom';
import { FlagshipStorytelling } from '../components/home/FlagshipStorytelling';
import { ScrollReveal, StaggerGroup, StaggerItem } from '../lib/motion';
import { ArrowRight, ShieldCheck, Truck, RotateCcw, Award } from 'lucide-react';
import { SeoHead, getPageMetadata, getOrganizationJsonLd, getWebSiteJsonLd } from '../seo';
import { supabase, SUPABASE_CONFIGURED } from '../lib/supabase';

export const Home: React.FC = () => {
  const { products, showToast } = useStore();
  const navigate = useNavigate();

  const bestSellers = products.filter(p => p.isBestSeller).slice(0, 8);
  const newArrivals = products.filter(p => p.isNew).slice(0, 4);
  const featured = products.find(p => p.slug === 'nova-air-pro') || products[0];

  return (
    <div className="space-y-24 pb-24">
      <SeoHead
        {...getPageMetadata('home')}
        jsonLd={[getOrganizationJsonLd(), getWebSiteJsonLd()]}
      />

      {/* SECTION 1: Cinematic Hero Showroom */}
      <HeroShowroom featured={featured} />

      {/* SECTION 2: Interactive Category Showroom */}
      <CategoryShowroom products={products} />

      {/* SECTION 3: Best Sellers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-600 dark:text-amber-400">
              Most Loved
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mt-1">
              Best Selling Devices
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/shop/bestseller')}
            className="group text-sm font-semibold text-[var(--text-primary)] hover:opacity-80 flex items-center gap-1.5 transition-opacity whitespace-nowrap"
          >
            <span>Explore Best Sellers</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </ScrollReveal>

        <StaggerGroup
          staggerSeconds={0.045}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {bestSellers.map(product => (
            <StaggerItem key={product.id}>
              <ProductCard product={product} />
            </StaggerItem>
          ))}
        </StaggerGroup>
      </section>

      {/* SECTION 4: Scroll-Driven Flagship Storytelling */}
      {featured && <FlagshipStorytelling product={featured} />}

      {/* SECTION 5: New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text-secondary)]">
              Freshly Engineered
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mt-1">
              New Arrivals
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/shop/new')}
            className="group text-sm font-semibold text-[var(--text-primary)] hover:opacity-80 flex items-center gap-1.5 transition-opacity whitespace-nowrap"
          >
            <span>See all new releases</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </ScrollReveal>

        <StaggerGroup
          staggerSeconds={0.05}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {newArrivals.map(product => (
            <StaggerItem key={product.id}>
              <ProductCard product={product} />
            </StaggerItem>
          ))}
        </StaggerGroup>
      </section>

      {/* SECTION 6: Why NOVA */}
      <section className="bg-[var(--surface-color)] border-y border-[var(--border-color)] py-16 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <StaggerGroup
            staggerSeconds={0.05}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            <StaggerItem className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-[var(--text-primary)]">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">Secure Payments</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                256-bit encrypted checkout supporting UPI, Cards, Net Banking, and Cash on Delivery.
              </p>
            </StaggerItem>
            <StaggerItem className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-[var(--text-primary)]">
                <Truck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">Fast & Free Delivery</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Free insured express shipping on all orders above ₹2,999 across India.
              </p>
            </StaggerItem>
            <StaggerItem className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-[var(--text-primary)]">
                <RotateCcw className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">7-Day Easy Returns</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Not completely satisfied? Return within 7 days for an instant replacement or full refund.
              </p>
            </StaggerItem>
            <StaggerItem className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-[var(--text-primary)]">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">1-Year NOVA Warranty</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Every NOVA product includes a comprehensive manufacturer warranty with doorstep service.
              </p>
            </StaggerItem>
          </StaggerGroup>
        </div>
      </section>

      {/* SECTION 7: Newsletter */}
      <ScrollReveal className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
          Join the NOVA Inner Circle
        </h2>
        <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
          Subscribe for early access to limited hardware drops, product updates, and ₹500 off your first order.
        </p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const emailInput = form.querySelector('input[type="email"]') as HTMLInputElement;
            const email = emailInput?.value;
            if (email && SUPABASE_CONFIGURED && supabase) {
              try {
                await supabase.from('newsletter_subscribers').insert({ email });
              } catch {
                // Ignore duplicate errors
              }
            }
            form.reset();
            showToast('Welcome to NOVA! Use code NOVA500 at checkout.');
          }}
          className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
        >
          <input
            type="email"
            required
            placeholder="Enter your email address"
            className="flex-1 bg-[var(--surface-color)] border border-[var(--border-color)] rounded-full px-5 py-3 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-primary)] transition-colors"
          />
          <button
            type="submit"
            className="bg-[var(--text-primary)] text-[var(--bg-color)] px-7 py-3 rounded-full text-sm font-semibold hover:opacity-90 active:scale-[0.98] transition-all"
          >
            Subscribe
          </button>
        </form>
      </ScrollReveal>
    </div>
  );
};
