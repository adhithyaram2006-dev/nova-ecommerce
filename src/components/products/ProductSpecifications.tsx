import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface ProductSpecificationsProps {
  description: string;
  specifications: { label: string; value: string }[];
  shippingInfo: string;
  warranty: string;
}

export const ProductSpecifications: React.FC<ProductSpecificationsProps> = ({
  description,
  specifications,
  shippingInfo,
  warranty
}) => {
  const [openSection, setOpenSection] = useState<string | null>('desc');

  const toggle = (sec: string) => {
    setOpenSection(openSection === sec ? null : sec);
  };

  return (
    <div className="border-t border-neutral-200 dark:border-neutral-800 divide-y divide-neutral-200 dark:divide-neutral-800 mt-10">
      
      {/* Description */}
      <div>
        <button
          onClick={() => toggle('desc')}
          className="w-full py-4 flex items-center justify-between text-left font-semibold text-neutral-900 dark:text-neutral-100"
        >
          <span>Description</span>
          {openSection === 'desc' ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
        {openSection === 'desc' && (
          <div className="pb-6 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            {description}
          </div>
        )}
      </div>

      {/* Specifications */}
      <div>
        <button
          onClick={() => toggle('specs')}
          className="w-full py-4 flex items-center justify-between text-left font-semibold text-neutral-900 dark:text-neutral-100"
        >
          <span>Specifications</span>
          {openSection === 'specs' ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
        {openSection === 'specs' && (
          <div className="pb-6">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                {specifications.map((spec, i) => (
                  <tr key={i}>
                    <td className="py-2.5 font-medium text-neutral-500 w-1/3">{spec.label}</td>
                    <td className="py-2.5 text-neutral-900 dark:text-neutral-100">{spec.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Shipping & Delivery */}
      <div>
        <button
          onClick={() => toggle('shipping')}
          className="w-full py-4 flex items-center justify-between text-left font-semibold text-neutral-900 dark:text-neutral-100"
        >
          <span>Shipping & Delivery</span>
          {openSection === 'shipping' ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
        {openSection === 'shipping' && (
          <div className="pb-6 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            {shippingInfo} Orders are dispatched within 24 hours from our fulfillment center. Standard delivery takes 3-5 business days.
          </div>
        )}
      </div>

      {/* Returns & Warranty */}
      <div>
        <button
          onClick={() => toggle('warranty')}
          className="w-full py-4 flex items-center justify-between text-left font-semibold text-neutral-900 dark:text-neutral-100"
        >
          <span>Returns & Warranty</span>
          {openSection === 'warranty' ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
        {openSection === 'warranty' && (
          <div className="pb-6 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed space-y-2">
            <p>7-day easy returns with zero restocking fees. Item must be in original packaging.</p>
            <p>{warranty}</p>
          </div>
        )}
      </div>

    </div>
  );
};
