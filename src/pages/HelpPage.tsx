import React, { useState } from 'react';
import { Search, ChevronDown, ChevronUp } from 'lucide-react';

export const HelpPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    { q: 'How do I track my order?', a: 'You can view real-time tracking information by navigating to your Account → My Orders, or clicking the Track Order button in your order confirmation email.' },
    { q: 'What is the return policy?', a: 'We offer a 7-day easy return policy for all products purchased on NOVA. Items must be returned in their original packaging with all accessories.' },
    { q: 'How long does shipping take?', a: 'Standard delivery takes 3-5 business days across India. Express delivery (1-2 days) is available at checkout.' },
    { q: 'Are NOVA products covered under warranty?', a: 'Yes! All devices come with a 1-year comprehensive manufacturer warranty with doorstep replacement support.' },
    { q: 'What payment methods are accepted?', a: 'We accept UPI, Credit / Debit Cards (Visa, Mastercard, RuPay), Net Banking, and Cash on Delivery.' }
  ];

  const filteredFaqs = faqs.filter(f => f.q.toLowerCase().includes(search.toLowerCase()) || f.a.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="max-w-4xl mx-auto px-4 py-16 space-y-12">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-neutral-900 dark:text-neutral-100">How can we help?</h1>
        <p className="text-neutral-500 text-sm">Search help articles or browse frequently asked questions</p>
        
        <div className="relative max-w-xl mx-auto pt-2">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search help articles..."
            className="w-full bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm shadow-sm focus:outline-none"
          />
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">Frequently Asked Questions</h3>
        <div className="space-y-3">
          {filteredFaqs.map((faq, idx) => (
            <div key={idx} className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden shadow-sm">
              <button
                onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                className="w-full p-6 text-left flex justify-between items-center font-semibold text-neutral-900 dark:text-neutral-100"
              >
                <span>{faq.q}</span>
                {openIndex === idx ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </button>
              {openIndex === idx && (
                <div className="px-6 pb-6 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed border-t border-neutral-100 dark:border-neutral-800 pt-4">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
