import React from 'react';
import { ConfigurationSummary as ConfigurationSummaryType } from '../types';
import { RotateCcw, AlertCircle, Sliders } from 'lucide-react';

export interface ConfigurationSummaryProps {
  summary: ConfigurationSummaryType;
  onReset: () => void;
}

export const ConfigurationSummary: React.FC<ConfigurationSummaryProps> = ({
  summary,
  onReset
}) => {
  const { items, priceBreakdown, resolvedSku, isValid, validationErrors } = summary;

  return (
    <div
      className="p-4 sm:p-5 rounded-2xl bg-[var(--surface-color)] border border-[var(--border-color)] space-y-4"
      aria-label="Your Product Configuration Summary"
    >
      <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-[var(--text-primary)]" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
            Your Configuration
          </h3>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          aria-label="Reset configuration to default"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Selected Options List */}
      {items.length > 0 && (
        <dl className="space-y-2 text-xs">
          {items.map(item => (
            <div key={item.groupId} className="flex items-baseline justify-between gap-3">
              <dt className="text-[var(--text-secondary)] font-medium">{item.groupName}:</dt>
              <dd className="text-[var(--text-primary)] font-semibold text-right">
                <span>{item.displayValue}</span>
                {item.priceDelta !== 0 && (
                  <span className="ml-1.5 font-mono text-[11px] text-[var(--text-secondary)]">
                    ({item.priceDelta > 0 ? `+₹${item.priceDelta.toLocaleString()}` : `-₹${Math.abs(item.priceDelta).toLocaleString()}`})
                  </span>
                )}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {/* Validation Errors */}
      {!isValid && validationErrors.length > 0 && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 space-y-1"
        >
          {validationErrors.map((err, i) => (
            <p
              key={`${err.groupId}-${i}`}
              className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1.5"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{err.message}</span>
            </p>
          ))}
        </div>
      )}

      {/* Deterministic Price Breakdown */}
      <div className="pt-3 border-t border-[var(--border-color)] space-y-1.5 text-xs">
        <div className="flex justify-between text-[var(--text-secondary)]">
          <span>Base Price</span>
          <span className="font-mono">₹{priceBreakdown.basePrice.toLocaleString()}</span>
        </div>

        <div className="flex justify-between text-[var(--text-secondary)]">
          <span>Customization</span>
          <span className="font-mono">
            {priceBreakdown.totalAdjustment >= 0
              ? `+₹${priceBreakdown.totalAdjustment.toLocaleString()}`
              : `-₹${Math.abs(priceBreakdown.totalAdjustment).toLocaleString()}`}
          </span>
        </div>

        <div className="flex items-baseline justify-between pt-2 border-t border-[var(--border-color)]">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Total
            </span>
            <p className="text-[10px] font-mono text-[var(--text-secondary)]">
              Config SKU: {resolvedSku}
            </p>
          </div>
          <span className="text-xl font-bold font-mono text-[var(--text-primary)]">
            ₹{priceBreakdown.finalPrice.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
};
