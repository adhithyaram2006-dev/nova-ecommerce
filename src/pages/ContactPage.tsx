import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Mail, Phone, Clock } from 'lucide-react';

export const ContactPage: React.FC = () => {
  const { showToast } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('✓ Message sent successfully! We will respond within 24 hours.');
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <h1 className="text-4xl font-bold text-neutral-900 dark:text-neutral-100">Contact Us</h1>
        <p className="text-neutral-500 text-sm">We're here to assist you with any questions about our products or orders.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="space-y-6 p-8 rounded-3xl bg-neutral-900 text-white shadow-xl">
          <h3 className="text-xl font-bold">Get in Touch</h3>
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-3 text-neutral-300">
              <Mail className="w-5 h-5 text-amber-400 shrink-0" />
              <span>support@nova-tech.example</span>
            </div>
            <div className="flex items-center gap-3 text-neutral-300">
              <Phone className="w-5 h-5 text-amber-400 shrink-0" />
              <span>+91 (0413) 229-8800</span>
            </div>
            <div className="flex items-center gap-3 text-neutral-300">
              <Clock className="w-5 h-5 text-amber-400 shrink-0" />
              <span>Mon – Sat: 9:00 AM – 7:00 PM IST</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white dark:bg-neutral-900 p-8 sm:p-10 rounded-3xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">Your Name</label>
                <input type="text" required value={name} onChange={e => setName(e.target.value)} placeholder="Aditya Ram" className="w-full bg-neutral-50 dark:bg-neutral-800 border rounded-xl px-4 py-3 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">Email Address</label>
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="aditya@example.com" className="w-full bg-neutral-50 dark:bg-neutral-800 border rounded-xl px-4 py-3 text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">Subject</label>
              <input type="text" required value={subject} onChange={e => setSubject(e.target.value)} placeholder="Order inquiry or product support" className="w-full bg-neutral-50 dark:bg-neutral-800 border rounded-xl px-4 py-3 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">Message</label>
              <textarea rows={5} required value={message} onChange={e => setMessage(e.target.value)} placeholder="How can we help you?" className="w-full bg-neutral-50 dark:bg-neutral-800 border rounded-xl p-4 text-sm" />
            </div>
            <button type="submit" className="bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 px-8 py-3.5 rounded-xl font-semibold hover:opacity-95 shadow-sm">
              Send Message
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
