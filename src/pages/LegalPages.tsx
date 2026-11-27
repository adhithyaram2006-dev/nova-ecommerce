import React from 'react';
import { useLocation } from 'react-router-dom';

export const LegalPages: React.FC = () => {
  const location = useLocation();
  const path = location.pathname.replace('/', '');

  const titles: Record<string, string> = {
    privacy: 'Privacy Policy',
    terms: 'Terms of Service',
    'shipping-policy': 'Shipping Policy',
    'return-policy': 'Return & Refund Policy',
    'cookie-policy': 'Cookie Policy'
  };

  const title = titles[path] || 'Legal Policy';

  return (
    <div className="max-w-4xl mx-auto px-4 py-16 space-y-8">
      <div className="space-y-2 border-b border-neutral-200 dark:border-neutral-800 pb-6">
        <h1 className="text-3xl font-bold text-neutral-900 dark:text-neutral-100">{title}</h1>
        <p className="text-xs text-neutral-500">Last updated: November 2026</p>
      </div>

      <div className="space-y-6 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">1. Overview</h2>
          <p>
            At NOVA Technologies, we respect your privacy and are committed to protecting your personal data. This document outlines how we collect, use, and safeguard information when you visit our website or purchase engineered products.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">2. Information We Collect</h2>
          <p>
            We collect information you provide directly during checkout or account creation, including your name, email address, delivery address, and phone number. Payment details are securely encrypted via certified payment gateways.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">3. Use of Information</h2>
          <p>
            Your information is used solely to fulfill orders, provide customer support, communicate shipment tracking updates, and improve our hardware and software ecosystem.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">4. Contact Information</h2>
          <p>
            If you have any questions regarding our policies, please contact our privacy compliance team at support@nova-tech.example.
          </p>
        </section>
      </div>
    </div>
  );
};
