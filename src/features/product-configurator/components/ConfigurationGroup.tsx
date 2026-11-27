import React from 'react';
import {
  ProductCustomizationGroup,
  ConfigurationSelection
} from '../types';
import { ConfigurationOption } from './ConfigurationOption';

export interface ConfigurationGroupProps {
  group: ProductCustomizationGroup;
  selection?: ConfigurationSelection;
  isRequired: boolean;
  isOptionAvailable: (groupId: string, optionId: string) => { available: boolean; reason?: string };
  onSelectOption: (groupId: string, optionId: string, quantity?: number) => void;
  onSetOptionValue: (groupId: string, value: string | number) => void;
}

export const ConfigurationGroup: React.FC<ConfigurationGroupProps> = ({
  group,
  selection,
  isRequired,
  isOptionAvailable,
  onSelectOption,
  onSetOptionValue
}) => {
  const selectedOptions = (selection?.optionIds || [])
    .map(id => group.options.find(o => o.id === id))
    .filter((o): o is NonNullable<typeof o> => Boolean(o));

  const selectedLabelSummary =
    group.selectionMode === 'value' || group.type === 'text'
      ? selection?.customValue
        ? `"${selection.customValue}"`
        : 'None'
      : selectedOptions.length > 0
      ? selectedOptions.map(o => o.label).join(', ')
      : 'None';

  return (
    <div className="space-y-2.5" role="group" aria-labelledby={`config-group-${group.id}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <label
            id={`config-group-${group.id}`}
            className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
          >
            {group.name}:{' '}
            <span className="text-[var(--text-primary)] font-bold normal-case">
              {selectedLabelSummary}
            </span>
          </label>
        </div>

        <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-secondary)]">
          {isRequired ? 'Required' : group.selectionMode === 'multiple' ? 'Multi-Select' : 'Optional'}
        </span>
      </div>

      {group.description && (
        <p className="text-xs text-[var(--text-secondary)]">{group.description}</p>
      )}

      {/* DROPDOWN CONTROL */}
      {group.type === 'dropdown' ? (
        <div>
          <select
            aria-label={group.name}
            value={selection?.optionIds[0] || ''}
            onChange={e => {
              const val = e.target.value;
              if (val) {
                onSelectOption(group.id, val);
              }
            }}
            className="w-full bg-[var(--surface-color)] border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-primary)]"
          >
            {!isRequired && <option value="">None</option>}
            {group.options.map(opt => {
              const avail = isOptionAvailable(group.id, opt.id);
              const priceSuffix =
                opt.priceAdjustment > 0
                  ? ` (+₹${opt.priceAdjustment.toLocaleString()})`
                  : opt.priceAdjustment < 0
                  ? ` (-₹${Math.abs(opt.priceAdjustment).toLocaleString()})`
                  : '';
              return (
                <option key={opt.id} value={opt.id} disabled={!avail.available}>
                  {opt.label}
                  {priceSuffix}
                  {!avail.available ? ` — ${avail.reason || 'Unavailable'}` : ''}
                </option>
              );
            })}
          </select>
        </div>
      ) : group.type === 'text' || group.selectionMode === 'value' ? (
        /* TEXT / PERSONALIZATION INPUT CONTROL */
        <div className="space-y-1.5">
          <div className="relative">
            <input
              type="text"
              aria-label={group.name}
              maxLength={group.maxLength || 32}
              value={selection?.customValue !== undefined ? String(selection.customValue) : ''}
              onChange={e => onSetOptionValue(group.id, e.target.value)}
              placeholder={group.placeholder || `Enter custom ${group.name.toLowerCase()}...`}
              className="w-full bg-[var(--surface-color)] border border-[var(--border-color)] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-primary)]"
            />
            {group.priceAdjustment ? (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-mono text-[var(--text-secondary)]">
                +₹{group.priceAdjustment.toLocaleString()}
              </span>
            ) : null}
          </div>
          <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
            <span>{group.helpText || 'Leave blank if no personalization is needed.'}</span>
            {group.maxLength && (
              <span className="font-mono">
                {String(selection?.customValue || '').length}/{group.maxLength}
              </span>
            )}
          </div>
        </div>
      ) : (
        /* SWATCH / BUTTON / RADIO / CHECKBOX / CARD / IMAGE / QUANTITY CONTROLS */
        <div
          className={
            group.type === 'radio' || group.type === 'checkbox' || group.type === 'quantity'
              ? 'space-y-2'
              : group.type === 'card' || group.type === 'image'
              ? 'grid grid-cols-1 sm:grid-cols-2 gap-2.5'
              : 'flex flex-wrap gap-2.5'
          }
        >
          {group.options.map(opt => {
            const avail = isOptionAvailable(group.id, opt.id);
            const isSelected = Boolean(selection?.optionIds.includes(opt.id));
            const qty = selection?.quantities?.[opt.id] ?? 0;

            return (
              <ConfigurationOption
                key={opt.id}
                groupId={group.id}
                controlType={group.type}
                option={opt}
                isSelected={isSelected}
                quantity={qty}
                isAvailable={avail.available}
                unavailableReason={avail.reason}
                onSelect={(optId, nextQty) => onSelectOption(group.id, optId, nextQty)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
