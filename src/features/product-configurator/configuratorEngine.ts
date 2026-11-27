import { Product } from '../../types';
import {
  ProductCustomizationGroup,
  ConfigurationSelection,
  ConfigurationPriceBreakdown,
  ConfigurationPriceAdjustment,
  ConfigurationSummary,
  ConfigurationSummaryItem,
  ConfigurationValidationError,
  ResolvedVisualState,
  ProductConfiguration
} from './types';
import { evaluateConfigurationRules, makeOptionKey } from './configuratorRules';

/**
 * Checks whether a product defines an explicit customization schema.
 */
export function hasProductCustomization(product: Product): boolean {
  return Boolean(
    product.customization &&
      product.customization.enabled !== false &&
      Array.isArray(product.customization.groups) &&
      product.customization.groups.length > 0
  );
}

/**
 * Resolves customization groups for a product.
 * If the product defines `product.customization.groups`, uses them sorted by `displayOrder`.
 * Otherwise synthesizes backward-compatible groups from `product.colors` and `product.variants`.
 */
export function resolveProductCustomizationGroups(
  product: Product
): ProductCustomizationGroup[] {
  if (hasProductCustomization(product) && product.customization) {
    return [...product.customization.groups].sort(
      (a, b) => a.displayOrder - b.displayOrder
    );
  }

  const synthesized: ProductCustomizationGroup[] = [];

  if (product.colors && product.colors.length > 0) {
    synthesized.push({
      id: 'color',
      name: 'Color',
      type: 'color',
      required: true,
      displayOrder: 1,
      selectionMode: 'single',
      options: product.colors.map((c, index) => ({
        id: c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        label: c.name,
        value: c.name,
        swatchColor: c.hex,
        priceAdjustment: 0,
        available: true,
        defaultSelected: index === 0
      }))
    });
  }

  if (product.variants && product.variants.length > 0) {
    product.variants.forEach((variant, idx) => {
      const groupId = variant.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      synthesized.push({
        id: groupId,
        name: variant.name,
        type: 'button',
        required: true,
        displayOrder: idx + 2,
        selectionMode: 'single',
        options: variant.options.map((opt, optIdx) => ({
          id: opt.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          label: opt.value,
          value: opt.value,
          priceAdjustment: opt.priceModifier || 0,
          available: opt.inStock,
          defaultSelected: optIdx === 0 && opt.inStock
        }))
      });
    });
  }

  return synthesized;
}

/**
 * Initializes default configuration selections for a product.
 */
export function initializeConfiguration(
  product: Product
): Record<string, ConfigurationSelection> {
  const groups = resolveProductCustomizationGroups(product);
  const selections: Record<string, ConfigurationSelection> = {};

  for (const group of groups) {
    if (group.selectionMode === 'value' || group.type === 'text') {
      selections[group.id] = {
        groupId: group.id,
        groupName: group.name,
        selectionMode: 'value',
        optionIds: [],
        customValue: ''
      };
      continue;
    }

    const defaultOptions = group.options.filter(
      opt => opt.available && opt.defaultSelected
    );

    if (group.selectionMode === 'single') {
      const fallbackOption =
        defaultOptions[0] ||
        (group.required ? group.options.find(opt => opt.available) : undefined);

      selections[group.id] = {
        groupId: group.id,
        groupName: group.name,
        selectionMode: 'single',
        optionIds: fallbackOption ? [fallbackOption.id] : []
      };
    } else {
      const initialQuantities: Record<string, number> = {};
      defaultOptions.forEach(opt => {
        initialQuantities[opt.id] = opt.minQuantity && opt.minQuantity > 0 ? opt.minQuantity : 1;
      });

      selections[group.id] = {
        groupId: group.id,
        groupName: group.name,
        selectionMode: 'multiple',
        optionIds: defaultOptions.map(o => o.id),
        quantities: initialQuantities
      };
    }
  }

  return sanitizeSelectionsAgainstRules(product, selections);
}

/**
 * Ensures any options disabled by active rules are deselected or replaced with valid fallbacks,
 * and applies any `auto_select` rule effects.
 */
export function sanitizeSelectionsAgainstRules(
  product: Product,
  selections: Record<string, ConfigurationSelection>
): Record<string, ConfigurationSelection> {
  const groups = resolveProductCustomizationGroups(product);
  const rules = product.customization?.rules;
  const evalResult = evaluateConfigurationRules(rules, selections, groups);

  const nextSelections: Record<string, ConfigurationSelection> = { ...selections };

  for (const group of groups) {
    const current = nextSelections[group.id];
    if (!current) continue;

    if (evalResult.hiddenGroups.has(group.id)) {
      nextSelections[group.id] = {
        ...current,
        optionIds: [],
        customValue: current.selectionMode === 'value' ? '' : undefined,
        quantities: {}
      };
      continue;
    }

    const validOptionIds = current.optionIds.filter(optId => {
      const opt = group.options.find(o => o.id === optId);
      if (!opt || !opt.available) return false;
      const key = makeOptionKey(group.id, optId);
      return !evalResult.disabledOptions[key]?.disabled;
    });

    if (
      group.selectionMode === 'single' &&
      validOptionIds.length === 0 &&
      (group.required || evalResult.requiredGroups.has(group.id))
    ) {
      const firstAvailable = group.options.find(opt => {
        if (!opt.available) return false;
        const key = makeOptionKey(group.id, opt.id);
        return !evalResult.disabledOptions[key]?.disabled;
      });
      if (firstAvailable) {
        validOptionIds.push(firstAvailable.id);
      }
    }

    nextSelections[group.id] = {
      ...current,
      optionIds: validOptionIds
    };
  }

  for (const auto of evalResult.autoSelections) {
    const targetGroup = groups.find(g => g.id === auto.groupId);
    const current = nextSelections[auto.groupId];
    if (!targetGroup || !current) continue;

    if (targetGroup.selectionMode === 'single') {
      nextSelections[auto.groupId] = {
        ...current,
        optionIds: [auto.optionId]
      };
    } else if (!current.optionIds.includes(auto.optionId)) {
      nextSelections[auto.groupId] = {
        ...current,
        optionIds: [...current.optionIds, auto.optionId],
        quantities: { ...(current.quantities || {}), [auto.optionId]: 1 }
      };
    }
  }

  return nextSelections;
}

/**
 * Checks if a specific option is currently available (combining static stock & dynamic rules).
 */
export function isOptionAvailable(
  product: Product,
  selections: Record<string, ConfigurationSelection>,
  groupId: string,
  optionId: string
): { available: boolean; reason?: string } {
  const groups = resolveProductCustomizationGroups(product);
  const group = groups.find(g => g.id === groupId);
  const option = group?.options.find(o => o.id === optionId);

  if (!group || !option) {
    return { available: false, reason: 'Option not found' };
  }

  if (!option.available) {
    return { available: false, reason: 'Out of stock' };
  }

  const evalResult = evaluateConfigurationRules(
    product.customization?.rules,
    selections,
    groups
  );

  const key = makeOptionKey(groupId, optionId);
  const ruleDisable = evalResult.disabledOptions[key];
  if (ruleDisable?.disabled) {
    return { available: false, reason: ruleDisable.reason };
  }

  return { available: true };
}

/**
 * Selects or toggles an option within a group.
 */
export function selectOption(
  product: Product,
  selections: Record<string, ConfigurationSelection>,
  groupId: string,
  optionId: string,
  quantity = 1
): Record<string, ConfigurationSelection> {
  const groups = resolveProductCustomizationGroups(product);
  const group = groups.find(g => g.id === groupId);
  if (!group) return selections;

  const availability = isOptionAvailable(product, selections, groupId, optionId);
  if (!availability.available) return selections;

  const current = selections[groupId] || {
    groupId: group.id,
    groupName: group.name,
    selectionMode: group.selectionMode,
    optionIds: []
  };

  let nextGroupSelection: ConfigurationSelection;

  if (group.selectionMode === 'single') {
    const isAlreadySelected = current.optionIds.includes(optionId);
    if (isAlreadySelected && !group.required) {
      nextGroupSelection = {
        ...current,
        optionIds: []
      };
    } else {
      nextGroupSelection = {
        ...current,
        optionIds: [optionId]
      };
    }
  } else {
    const exists = current.optionIds.includes(optionId);
    const nextQuantities = { ...(current.quantities || {}) };

    if (exists && group.type !== 'quantity') {
      delete nextQuantities[optionId];
      nextGroupSelection = {
        ...current,
        optionIds: current.optionIds.filter(id => id !== optionId),
        quantities: nextQuantities
      };
    } else {
      const clampedQty = Math.max(0, quantity);
      if (clampedQty === 0) {
        delete nextQuantities[optionId];
        nextGroupSelection = {
          ...current,
          optionIds: current.optionIds.filter(id => id !== optionId),
          quantities: nextQuantities
        };
      } else {
        nextQuantities[optionId] = clampedQty;
        nextGroupSelection = {
          ...current,
          optionIds: exists ? current.optionIds : [...current.optionIds, optionId],
          quantities: nextQuantities
        };
      }
    }
  }

  const updated = {
    ...selections,
    [groupId]: nextGroupSelection
  };

  return sanitizeSelectionsAgainstRules(product, updated);
}

/**
 * Sets a custom text or numeric value for a value-based group (e.g. Engraving).
 */
export function setOptionValue(
  product: Product,
  selections: Record<string, ConfigurationSelection>,
  groupId: string,
  value: string | number
): Record<string, ConfigurationSelection> {
  const groups = resolveProductCustomizationGroups(product);
  const group = groups.find(g => g.id === groupId);
  if (!group) return selections;

  const strValue = typeof value === 'string' && group.maxLength
    ? value.slice(0, group.maxLength)
    : value;

  const updated: Record<string, ConfigurationSelection> = {
    ...selections,
    [groupId]: {
      groupId: group.id,
      groupName: group.name,
      selectionMode: 'value',
      optionIds: [],
      customValue: strValue
    }
  };

  return sanitizeSelectionsAgainstRules(product, updated);
}

/**
 * Removes an option (or clears a group selection).
 */
export function removeOption(
  product: Product,
  selections: Record<string, ConfigurationSelection>,
  groupId: string,
  optionId?: string
): Record<string, ConfigurationSelection> {
  const groups = resolveProductCustomizationGroups(product);
  const group = groups.find(g => g.id === groupId);
  const current = selections[groupId];
  if (!group || !current) return selections;

  let nextGroupSelection: ConfigurationSelection;

  if (current.selectionMode === 'value') {
    nextGroupSelection = {
      ...current,
      customValue: ''
    };
  } else if (!optionId) {
    nextGroupSelection = {
      ...current,
      optionIds: [],
      quantities: {}
    };
  } else {
    const nextQuantities = { ...(current.quantities || {}) };
    delete nextQuantities[optionId];
    nextGroupSelection = {
      ...current,
      optionIds: current.optionIds.filter(id => id !== optionId),
      quantities: nextQuantities
    };
  }

  return sanitizeSelectionsAgainstRules(product, {
    ...selections,
    [groupId]: nextGroupSelection
  });
}

/**
 * Resets configuration back to the product's initial defaults.
 */
export function resetConfiguration(
  product: Product
): Record<string, ConfigurationSelection> {
  return initializeConfiguration(product);
}

/**
 * Deterministically calculates base price, option adjustments, rule modifiers, and final UX display price.
 * Note: Client-side pricing is strictly for live UX feedback; checkout remains server-authoritative.
 */
export function calculatePrice(
  product: Product,
  selections: Record<string, ConfigurationSelection>
): ConfigurationPriceBreakdown {
  const groups = resolveProductCustomizationGroups(product);
  const evalResult = evaluateConfigurationRules(
    product.customization?.rules,
    selections,
    groups
  );

  const adjustments: ConfigurationPriceAdjustment[] = [];

  for (const group of groups) {
    if (evalResult.hiddenGroups.has(group.id)) continue;
    const selection = selections[group.id];
    if (!selection) continue;

    if (selection.selectionMode === 'value' || group.type === 'text') {
      const hasText =
        selection.customValue !== undefined &&
        String(selection.customValue).trim().length > 0;
      if (hasText && group.priceAdjustment && group.priceAdjustment !== 0) {
        adjustments.push({
          id: `input-${group.id}`,
          source: 'input',
          groupId: group.id,
          groupName: group.name,
          label: `${group.name}: "${String(selection.customValue).trim()}"`,
          amount: group.priceAdjustment,
          compareAtAmount: group.priceAdjustment
        });
      }
      continue;
    }

    for (const optId of selection.optionIds) {
      const opt = group.options.find(o => o.id === optId);
      if (!opt) continue;
      const qty = selection.quantities?.[optId] ?? 1;
      const lineAmount = opt.priceAdjustment * qty;
      const lineCompareAt = (opt.compareAtAdjustment ?? opt.priceAdjustment) * qty;

      if (lineAmount !== 0 || lineCompareAt !== 0) {
        adjustments.push({
          id: `opt-${group.id}-${opt.id}`,
          source: 'option',
          groupId: group.id,
          groupName: group.name,
          optionId: opt.id,
          label:
            qty > 1
              ? `${group.name}: ${opt.label} (×${qty})`
              : `${group.name}: ${opt.label}`,
          amount: lineAmount,
          compareAtAmount: lineCompareAt,
          quantity: qty
        });
      }
    }
  }

  for (const ruleAdj of evalResult.rulePriceAdjustments) {
    adjustments.push(ruleAdj);
  }

  const totalAdjustment = adjustments.reduce((sum, adj) => sum + adj.amount, 0);
  const totalCompareAtAdjustment = adjustments.reduce(
    (sum, adj) => sum + (adj.compareAtAmount ?? adj.amount),
    0
  );

  const basePrice = product.price;
  const baseCompareAtPrice = product.compareAtPrice || product.price;

  return {
    basePrice,
    baseCompareAtPrice,
    adjustments,
    totalAdjustment,
    totalCompareAtAdjustment,
    finalPrice: Math.max(0, basePrice + totalAdjustment),
    finalCompareAtPrice: Math.max(0, baseCompareAtPrice + totalCompareAtAdjustment)
  };
}

/**
 * Validates whether all required groups and active rule constraints are satisfied.
 */
export function validateConfiguration(
  product: Product,
  selections: Record<string, ConfigurationSelection>
): { isValid: boolean; errors: ConfigurationValidationError[] } {
  const groups = resolveProductCustomizationGroups(product);
  const evalResult = evaluateConfigurationRules(
    product.customization?.rules,
    selections,
    groups
  );

  const errors: ConfigurationValidationError[] = [];

  for (const group of groups) {
    if (evalResult.hiddenGroups.has(group.id)) continue;

    const isRequired = group.required || evalResult.requiredGroups.has(group.id);
    const selection = selections[group.id];

    if (isRequired) {
      if (group.selectionMode === 'value' || group.type === 'text') {
        const hasVal =
          selection?.customValue !== undefined &&
          String(selection.customValue).trim().length > 0;
        if (!hasVal) {
          errors.push({
            groupId: group.id,
            groupName: group.name,
            message: `Please enter a value for ${group.name}.`
          });
        }
      } else if (!selection || selection.optionIds.length === 0) {
        errors.push({
          groupId: group.id,
          groupName: group.name,
          message: `Please select an option for ${group.name}.`
        });
      }
    }

    if (selection) {
      for (const optId of selection.optionIds) {
        const avail = isOptionAvailable(product, selections, group.id, optId);
        if (!avail.available) {
          errors.push({
            groupId: group.id,
            groupName: group.name,
            message: avail.reason || `Selected option in ${group.name} is unavailable.`
          });
        }
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Builds a complete human-readable and machine-identifiable summary of the active configuration.
 */
export function getConfigurationSummary(
  product: Product,
  selections: Record<string, ConfigurationSelection>
): ConfigurationSummary {
  const groups = resolveProductCustomizationGroups(product);
  const evalResult = evaluateConfigurationRules(
    product.customization?.rules,
    selections,
    groups
  );
  const priceBreakdown = calculatePrice(product, selections);
  const validation = validateConfiguration(product, selections);

  const items: ConfigurationSummaryItem[] = [];
  const skuParts: string[] = [product.sku];
  const signatureParts: string[] = [product.id];

  for (const group of groups) {
    if (evalResult.hiddenGroups.has(group.id)) continue;
    const selection = selections[group.id];
    if (!selection) continue;

    if (selection.selectionMode === 'value' || group.type === 'text') {
      const val =
        selection.customValue !== undefined
          ? String(selection.customValue).trim()
          : '';
      if (val.length > 0) {
        items.push({
          groupId: group.id,
          groupName: group.name,
          displayValue: `"${val}"`,
          priceDelta: group.priceAdjustment || 0
        });
        signatureParts.push(`${group.id}:${val}`);
      }
      continue;
    }

    if (selection.optionIds.length === 0) continue;

    const selectedOptions = selection.optionIds
      .map(id => group.options.find(o => o.id === id))
      .filter((o): o is NonNullable<typeof o> => Boolean(o));

    if (selectedOptions.length === 0) continue;

    const labels = selectedOptions.map(opt => {
      const qty = selection.quantities?.[opt.id] ?? 1;
      return qty > 1 ? `${opt.label} (×${qty})` : opt.label;
    });

    const priceDelta = selectedOptions.reduce((sum, opt) => {
      const qty = selection.quantities?.[opt.id] ?? 1;
      return sum + opt.priceAdjustment * qty;
    }, 0);

    const skuFragments = selectedOptions
      .map(o => o.skuCode)
      .filter((code): code is string => Boolean(code));

    if (skuFragments.length > 0) {
      skuParts.push(skuFragments.join('-'));
    }

    items.push({
      groupId: group.id,
      groupName: group.name,
      displayValue: labels.join(', '),
      priceDelta,
      skuFragment: skuFragments.join('-') || undefined
    });

    const sigOptionIds = [...selection.optionIds]
      .sort()
      .map(id => {
        const qty = selection.quantities?.[id] ?? 1;
        return qty > 1 ? `${id}x${qty}` : id;
      })
      .join('+');

    signatureParts.push(`${group.id}=${sigOptionIds}`);
  }

  return {
    items,
    priceBreakdown,
    resolvedSku: skuParts.join('-'),
    signature: signatureParts.join('|'),
    isValid: validation.isValid,
    validationErrors: validation.errors
  };
}

/**
 * Resolves the active visual assets (gallery images, 360° frame sequence, preview image)
 * based on the current configuration selections and rules.
 */
export function getVisualState(
  product: Product,
  selections: Record<string, ConfigurationSelection>
): ResolvedVisualState {
  const groups = resolveProductCustomizationGroups(product);
  const evalResult = evaluateConfigurationRules(
    product.customization?.rules,
    selections,
    groups
  );

  // Determine visualKey from rules first, then from selected option metadata/id
  let activeVisualKey = evalResult.activeVisualKey;

  if (!activeVisualKey && product.visuals?.configurationVisuals) {
    const configVisualMap = product.visuals.configurationVisuals;
    for (const group of groups) {
      const sel = selections[group.id];
      if (!sel) continue;
      for (const optId of sel.optionIds) {
        const opt = group.options.find(o => o.id === optId);
        const metaKey = opt?.metadata?.visualKey;
        if (typeof metaKey === 'string' && configVisualMap[metaKey]) {
          activeVisualKey = metaKey;
          break;
        }
        if (configVisualMap[optId]) {
          activeVisualKey = optId;
          break;
        }
      }
      if (activeVisualKey) break;
    }
  }

  const configVisual =
    activeVisualKey && product.visuals?.configurationVisuals
      ? product.visuals.configurationVisuals[activeVisualKey]
      : undefined;

  // Resolve 360 sequence: configuration-specific -> default product 360 -> undefined
  const viewer360 =
    configVisual?.viewer360 && configVisual.viewer360.frames.length > 0
      ? configVisual.viewer360
      : product.visuals?.viewer360 && product.visuals.viewer360.frames.length > 0
      ? product.visuals.viewer360
      : undefined;

  // Resolve real 3D GLB/GLTF model if present: configuration-specific -> product default -> undefined
  const model3d =
    configVisual?.model3d?.src
      ? configVisual.model3d
      : product.visuals?.model3d?.src
      ? product.visuals.model3d
      : undefined;

  // Resolve gallery images: configuration-specific -> product.visuals.gallery -> product.images
  const galleryImages =
    configVisual?.gallery && configVisual.gallery.length > 0
      ? configVisual.gallery
      : product.visuals?.gallery && product.visuals.gallery.length > 0
      ? product.visuals.gallery
      : product.images;

  const previewImage =
    configVisual?.previewImage ||
    model3d?.poster ||
    viewer360?.frames[viewer360.initialFrame || 0] ||
    galleryImages[0] ||
    product.images[0];

  return {
    activeVisualKey,
    galleryImages,
    viewer360,
    model3d,
    has360: Boolean(viewer360 && viewer360.frames.length > 0),
    has3DModel: Boolean(model3d?.src),
    previewImage
  };
}

/**
 * Packages the current selections and summary into a serializable ProductConfiguration payload for CartItem.
 */
export function buildProductConfiguration(
  product: Product,
  selections: Record<string, ConfigurationSelection>
): ProductConfiguration {
  const summary = getConfigurationSummary(product, selections);
  const visualState = getVisualState(product, selections);

  return {
    productId: product.id,
    selections,
    summary,
    visualKey: visualState.activeVisualKey
  };
}
