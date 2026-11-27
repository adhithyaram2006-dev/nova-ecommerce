import React from 'react';
import {
  CustomizationControlType,
  ProductCustomizationOption
} from '../types';
import { Check, Lock, Minus, Plus } from 'lucide-react';

export interface ConfigurationOptionProps {
  groupId: string;
  controlType: CustomizationControlType;
  option: ProductCustomizationOption;
  isSelected: boolean;
  quantity?: number;
  isAvailable: boolean;
  unavailableReason?: string;
  onSelect: (optionId: string, quantity?: number) => void;
}

export const ConfigurationOption: React.FC<ConfigurationOptionProps> = ({
  controlType,
  option,
  isSelected,
  quantity = 0,
  isAvailable,
  unavailableReason,
  onSelect
}) => {
  const formatPriceDelta = (delta: number) => {
    if (delta === 0) return '';
    return delta > 0
      ? `+₹${delta.toLocaleString()}`
      : `-₹${Math.abs(delta).toLocaleString()}`;
  };

  const priceDeltaLabel = formatPriceDelta(option.priceAdjustment);

  const isLightHex = (hex?: string) => {
    if (!hex) return false;
    const upper = hex.toUpperCase();
    return (
      upper === '#FFFFFF' ||
      upper === '#F3F4F6' ||
      upper === '#F9FAFB' ||
      upper === '#E5E7EB' ||
      upper === '#F4F4F5'
    );
  };

  // 1. COLOR / SWATCH CONTROL
  if (controlType === 'color' || controlType === 'swatch') {
    return (
      <button
        type="button"
        disabled={!isAvailable}
        onClick={() => onSelect(option.id)}
        aria-pressed={isSelected}
        aria-label={`${option.label}${priceDeltaLabel ? ` (${priceDeltaLabel})` : ''}${
          !isAvailable ? ` - ${unavailableReason || 'Unavailable'}` : ''
        }`}
        title={
          !isAvailable
            ? `${option.label}: ${unavailableReason || 'Unavailable'}`
            : `${option.label}${priceDeltaLabel ? ` (${priceDeltaLabel})` : ''}`
        }
        className={`group relative flex items-center gap-2.5 px-3 py-2 rounded-xl border text-xs font-medium transition-all ${
          !isAvailable
            ? 'opacity-40 cursor-not-allowed border-[var(--border-color)] bg-neutral-100 dark:bg-neutral-800/50'
            : isSelected
            ? 'border-[var(--text-primary)] bg-[var(--surface-color)] ring-1 ring-[var(--text-primary)] shadow-sm'
            : 'border-[var(--border-color)] bg-[var(--surface-color)] hover:border-neutral-400 dark:hover:border-neutral-600'
        }`}
      >
        <span
          className="w-5 h-5 rounded-full border border-neutral-300 dark:border-neutral-600 flex items-center justify-center shrink-0"
          style={{ backgroundColor: option.swatchColor || '#111111' }}
        >
          {isSelected && (
            <Check
              className={`w-3 h-3 ${
                isLightHex(option.swatchColor) ? 'text-black' : 'text-white'
              }`}
            />
          )}
        </span>
        <span className="text-[var(--text-primary)] font-semibold">{option.label}</span>
        {priceDeltaLabel && (
          <span className="text-[11px] font-mono text-[var(--text-secondary)]">
            {priceDeltaLabel}
          </span>
        )}
      </button>
    );
  }

  // 2. RADIO CONTROL
  if (controlType === 'radio') {
    return (
      <button
        type="button"
        disabled={!isAvailable}
        onClick={() => onSelect(option.id)}
        aria-pressed={isSelected}
        className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between gap-4 ${
          !isAvailable
            ? 'opacity-40 cursor-not-allowed border-[var(--border-color)] bg-neutral-100 dark:bg-neutral-800/40'
            : isSelected
            ? 'border-[var(--text-primary)] bg-[var(--surface-color)] ring-1 ring-[var(--text-primary)]'
            : 'border-[var(--border-color)] bg-[var(--surface-color)] hover:border-neutral-400'
        }`}
      >
        <div className="flex items-start gap-3">
          <span
            className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
              isSelected
                ? 'border-[var(--text-primary)] bg-[var(--text-primary)]'
                : 'border-neutral-400'
            }`}
          >
            {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-[var(--bg-color)]" />}
          </span>
          <div>
            <p className="text-xs font-semibold text-[var(--text-primary)]">{option.label}</p>
            {option.description && (
              <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                {option.description}
              </p>
            )}
            {!isAvailable && unavailableReason && (
              <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-0.5 flex items-center gap-1">
                <Lock className="w-3 h-3" />
                <span>{unavailableReason}</span>
              </p>
            )}
          </div>
        </div>
        <span className="text-xs font-mono font-semibold text-[var(--text-primary)] shrink-0">
          {priceDeltaLabel || 'Included'}
        </span>
      </button>
    );
  }

  // 3. CHECKBOX CONTROL
  if (controlType === 'checkbox') {
    return (
      <button
        type="button"
        disabled={!isAvailable}
        onClick={() => onSelect(option.id)}
        aria-pressed={isSelected}
        className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between gap-4 ${
          !isAvailable
            ? 'opacity-40 cursor-not-allowed border-[var(--border-color)] bg-neutral-100 dark:bg-neutral-800/40'
            : isSelected
            ? 'border-[var(--text-primary)] bg-[var(--surface-color)] ring-1 ring-[var(--text-primary)]'
            : 'border-[var(--border-color)] bg-[var(--surface-color)] hover:border-neutral-400'
        }`}
      >
        <div className="flex items-start gap-3">
          <span
            className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
              isSelected
                ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-color)]'
                : 'border-neutral-400'
            }`}
          >
            {isSelected && <Check className="w-3 h-3" />}
          </span>
          <div>
            <p className="text-xs font-semibold text-[var(--text-primary)]">{option.label}</p>
            {option.description && (
              <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                {option.description}
              </p>
            )}
            {!isAvailable && unavailableReason && (
              <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-0.5">
                {unavailableReason}
              </p>
            )}
          </div>
        </div>
        <span className="text-xs font-mono font-semibold text-[var(--text-primary)] shrink-0">
          {priceDeltaLabel || 'Included'}
        </span>
      </button>
    );
  }

  // 4. QUANTITY CONTROL
  if (controlType === 'quantity') {
    const minQ = option.minQuantity ?? 0;
    const maxQ = option.maxQuantity ?? 10;
    const currentQ = isSelected ? Math.max(1, quantity) : 0;

    return (
      <div
        className={`p-3.5 rounded-xl border transition-all flex items-center justify-between gap-4 ${
          !isAvailable
            ? 'opacity-40 border-[var(--border-color)] bg-neutral-100 dark:bg-neutral-800/40'
            : currentQ > 0
            ? 'border-[var(--text-primary)] bg-[var(--surface-color)]'
            : 'border-[var(--border-color)] bg-[var(--surface-color)]'
        }`}
      >
        <div>
          <p className="text-xs font-semibold text-[var(--text-primary)]">{option.label}</p>
          {option.description && (
            <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
              {option.description}
            </p>
          )}
          <p className="text-[11px] font-mono text-[var(--text-secondary)] mt-1">
            {priceDeltaLabel ? `${priceDeltaLabel} each` : 'Included'}
          </p>
        </div>

        <div className="flex items-center border border-[var(--border-color)] rounded-lg overflow-hidden bg-[var(--bg-color)]">
          <button
            type="button"
            disabled={!isAvailable || currentQ <= minQ}
            onClick={() => onSelect(option.id, Math.max(minQ, currentQ - 1))}
            aria-label={`Decrease ${option.label} quantity`}
            className="p-2 hover:bg-neutral-200 dark:hover:bg-neutral-800 disabled:opacity-40"
          >
            <Minus className="w-3 h-3" />
          </button>
          <span className="px-3 text-xs font-mono font-semibold text-[var(--text-primary)]">
            {currentQ}
          </span>
          <button
            type="button"
            disabled={!isAvailable || currentQ >= maxQ}
            onClick={() => onSelect(option.id, Math.min(maxQ, currentQ + 1))}
            aria-label={`Increase ${option.label} quantity`}
            className="p-2 hover:bg-neutral-200 dark:hover:bg-neutral-800 disabled:opacity-40"
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>
      </div>
    );
  }

  // 5. IMAGE / CARD CONTROL
  if (controlType === 'image' || controlType === 'card') {
    return (
      <button
        type="button"
        disabled={!isAvailable}
        onClick={() => onSelect(option.id)}
        aria-pressed={isSelected}
        className={`text-left p-3.5 rounded-xl border transition-all flex flex-col justify-between gap-2 ${
          !isAvailable
            ? 'opacity-40 cursor-not-allowed border-[var(--border-color)] bg-neutral-100 dark:bg-neutral-800/40'
            : isSelected
            ? 'border-[var(--text-primary)] bg-[var(--surface-color)] ring-1 ring-[var(--text-primary)] shadow-sm'
            : 'border-[var(--border-color)] bg-[var(--surface-color)] hover:border-neutral-400'
        }`}
      >
        <div className="flex items-start gap-3">
          {option.image && (
            <img
              src={option.image}
              alt={option.label}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-lg object-cover border border-[var(--border-color)] shrink-0"
            />
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                {option.label}
              </p>
              {isSelected && <Check className="w-3.5 h-3.5 text-[var(--text-primary)] shrink-0" />}
            </div>
            {option.description && (
              <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 line-clamp-2">
                {option.description}
              </p>
            )}
          </div>
        </div>

        <div className="pt-2 border-t border-[var(--border-color)] flex items-center justify-between text-[11px]">
          <span className="text-[var(--text-secondary)]">
            {!isAvailable ? unavailableReason || 'Unavailable' : option.skuCode || 'Option'}
          </span>
          <span className="font-mono font-semibold text-[var(--text-primary)]">
            {priceDeltaLabel || 'Included'}
          </span>
        </div>
      </button>
    );
  }

  // 6. DEFAULT: BUTTON CONTROL
  return (
    <button
      type="button"
      disabled={!isAvailable}
      onClick={() => onSelect(option.id)}
      aria-pressed={isSelected}
      title={!isAvailable ? unavailableReason || 'Unavailable' : option.description || option.label}
      className={`px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-2 ${
        !isAvailable
          ? 'opacity-40 cursor-not-allowed bg-neutral-100 dark:bg-neutral-800 line-through border-[var(--border-color)]'
          : isSelected
          ? 'bg-[var(--text-primary)] text-[var(--bg-color)] border-[var(--text-primary)] shadow-sm'
          : 'bg-[var(--surface-color)] text-[var(--text-primary)] border-[var(--border-color)] hover:border-neutral-400'
      }`}
    >
      <span>{option.label}</span>
      {priceDeltaLabel && (
        <span
          className={`text-[11px] font-mono ${
            isSelected ? 'opacity-90' : 'text-[var(--text-secondary)]'
          }`}
        >
          {priceDeltaLabel}
        </span>
      )}
    </button>
  );
};
