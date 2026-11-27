import React from 'react';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 py-16 space-y-16">
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <p className="text-xs uppercase tracking-widest text-[var(--text-secondary)] font-semibold">Technology, refined.</p>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[var(--text-primary)]">Designed for the way you live, work and create.</h1>
        <p className="text-[var(--text-secondary)] text-base leading-relaxed">
          At NOVA, we believe technology should feel intuitive, calm, and enduring. We strip away unnecessary complexity to engineer products that blend seamlessly into your daily rituals.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
        <div className="space-y-4">
          <h3 className="text-2xl font-bold text-[var(--text-primary)]">Crafted without compromise</h3>
          <p className="text-[var(--text-secondary)] leading-relaxed text-sm">
            Every product in our portfolio—from acoustic instruments to precision wearables—is designed in-house with obsessive attention to material quality, acoustic engineering, and sustainable longevity.
          </p>
          <p className="text-[var(--text-secondary)] leading-relaxed text-sm">
            We partner with ethical manufacturers and use 100% recyclable aluminum and plastic-free packaging across all product lines.
          </p>
        </div>
        <div className="aspect-video rounded-2xl overflow-hidden bg-neutral-200 dark:bg-neutral-800 border border-[var(--border-color)]">
          <img
            src="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1000&q=80"
            alt="NOVA Design Studio"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  );
};
