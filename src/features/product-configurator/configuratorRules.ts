import {
  ConfigurationRule,
  ConfigurationRuleCondition,
  ConfigurationSelection,
  ConfigurationPriceAdjustment,
  ProductCustomizationGroup
} from './types';

export interface RuleEvaluationResult {
  disabledOptions: Record<string, { disabled: boolean; reason?: string }>;
  requiredGroups: Set<string>;
  hiddenGroups: Set<string>;
  rulePriceAdjustments: ConfigurationPriceAdjustment[];
  activeVisualKey?: string;
  autoSelections: { groupId: string; optionId: string }[];
}

export function makeOptionKey(groupId: string, optionId: string): string {
  return `${groupId}:${optionId}`;
}

export function evaluateCondition(
  condition: ConfigurationRuleCondition,
  selections: Record<string, ConfigurationSelection>,
  groups: ProductCustomizationGroup[]
): boolean {
  const selection = selections[condition.groupId];
  const group = groups.find(g => g.id === condition.groupId);

  const hasAnySelection = Boolean(
    selection &&
      (selection.optionIds.length > 0 ||
        (selection.customValue !== undefined &&
          String(selection.customValue).trim().length > 0))
  );

  switch (condition.operator) {
    case 'has_value':
      return hasAnySelection;

    case 'is_empty':
      return !hasAnySelection;

    case 'equals': {
      if (!selection) return false;
      if (condition.optionId) {
        return (
          selection.optionIds.length === 1 &&
          selection.optionIds[0] === condition.optionId
        );
      }
      if (condition.value !== undefined) {
        if (selection.customValue !== undefined) {
          return String(selection.customValue) === String(condition.value);
        }
        const selectedOption = group?.options.find(
          opt => opt.id === selection.optionIds[0]
        );
        return selectedOption
          ? String(selectedOption.value) === String(condition.value)
          : false;
      }
      return false;
    }

    case 'not_equals':
      return !evaluateCondition(
        { ...condition, operator: 'equals' },
        selections,
        groups
      );

    case 'includes': {
      if (!selection) return false;
      if (condition.optionId) {
        return selection.optionIds.includes(condition.optionId);
      }
      if (condition.value !== undefined && group) {
        const matchingOption = group.options.find(
          opt => String(opt.value) === String(condition.value)
        );
        return matchingOption
          ? selection.optionIds.includes(matchingOption.id)
          : false;
      }
      return false;
    }

    case 'not_includes':
      return !evaluateCondition(
        { ...condition, operator: 'includes' },
        selections,
        groups
      );

    default:
      return false;
  }
}

export function evaluateConfigurationRules(
  rules: ConfigurationRule[] | undefined,
  selections: Record<string, ConfigurationSelection>,
  groups: ProductCustomizationGroup[]
): RuleEvaluationResult {
  const result: RuleEvaluationResult = {
    disabledOptions: {},
    requiredGroups: new Set<string>(),
    hiddenGroups: new Set<string>(),
    rulePriceAdjustments: [],
    activeVisualKey: undefined,
    autoSelections: []
  };

  if (!rules || rules.length === 0) {
    return result;
  }

  for (const rule of rules) {
    const allConditionsMet =
      rule.conditions.length > 0 &&
      rule.conditions.every(cond => evaluateCondition(cond, selections, groups));

    if (!allConditionsMet) continue;

    for (const effect of rule.effects) {
      switch (effect.type) {
        case 'disable_option': {
          if (effect.targetGroupId && effect.targetOptionId) {
            const key = makeOptionKey(effect.targetGroupId, effect.targetOptionId);
            result.disabledOptions[key] = {
              disabled: true,
              reason: effect.reason || rule.description || 'Incompatible with current selection'
            };
          }
          break;
        }

        case 'require_group': {
          if (effect.targetGroupId) {
            result.requiredGroups.add(effect.targetGroupId);
          }
          break;
        }

        case 'hide_group': {
          if (effect.targetGroupId) {
            result.hiddenGroups.add(effect.targetGroupId);
          }
          break;
        }

        case 'price_modifier': {
          if (typeof effect.priceAdjustment === 'number' && effect.priceAdjustment !== 0) {
            result.rulePriceAdjustments.push({
              id: `rule-${rule.id}`,
              source: 'rule',
              groupId: effect.targetGroupId,
              optionId: effect.targetOptionId,
              label: effect.label || rule.name || 'Configuration Adjustment',
              amount: effect.priceAdjustment,
              compareAtAmount: effect.compareAtAdjustment ?? effect.priceAdjustment
            });
          }
          break;
        }

        case 'set_visual': {
          if (effect.visualKey) {
            result.activeVisualKey = effect.visualKey;
          }
          break;
        }

        case 'auto_select': {
          if (effect.targetGroupId && effect.targetOptionId) {
            result.autoSelections.push({
              groupId: effect.targetGroupId,
              optionId: effect.targetOptionId
            });
          }
          break;
        }

        default:
          break;
      }
    }
  }

  return result;
}
