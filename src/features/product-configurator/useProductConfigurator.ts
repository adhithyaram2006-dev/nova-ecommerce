import { useState, useEffect, useMemo, useCallback } from 'react';
import { Product } from '../../types';
import {
  ConfigurationSelection,
  ConfigurationPriceBreakdown,
  ConfigurationSummary,
  ConfigurationValidationError,
  ResolvedVisualState,
  ProductConfiguration,
  ProductCustomizationGroup
} from './types';
import {
  hasProductCustomization,
  resolveProductCustomizationGroups,
  initializeConfiguration as engineInitConfig,
  selectOption as engineSelectOption,
  setOptionValue as engineSetOptionValue,
  removeOption as engineRemoveOption,
  resetConfiguration as engineResetConfig,
  calculatePrice as engineCalculatePrice,
  validateConfiguration as engineValidateConfig,
  getConfigurationSummary as engineGetSummary,
  isOptionAvailable as engineIsOptionAvailable,
  getVisualState as engineGetVisualState,
  buildProductConfiguration
} from './configuratorEngine';
import { evaluateConfigurationRules } from './configuratorRules';

export interface UseProductConfiguratorReturn {
  isCustomizable: boolean;
  groups: ProductCustomizationGroup[];
  selections: Record<string, ConfigurationSelection>;
  priceBreakdown: ConfigurationPriceBreakdown;
  summary: ConfigurationSummary;
  visualState: ResolvedVisualState;
  configuration: ProductConfiguration;
  initializeConfiguration: (targetProduct?: Product) => void;
  selectOption: (groupId: string, optionId: string, quantity?: number) => void;
  setOptionValue: (groupId: string, value: string | number) => void;
  removeOption: (groupId: string, optionId?: string) => void;
  resetConfiguration: () => void;
  validateConfiguration: () => { isValid: boolean; errors: ConfigurationValidationError[] };
  calculatePrice: () => ConfigurationPriceBreakdown;
  getConfigurationSummary: () => ConfigurationSummary;
  isOptionAvailable: (groupId: string, optionId: string) => { available: boolean; reason?: string };
  isGroupRequired: (groupId: string) => boolean;
  getVisualState: () => ResolvedVisualState;
}

export function useProductConfigurator(product: Product): UseProductConfiguratorReturn {
  const [selections, setSelections] = useState<Record<string, ConfigurationSelection>>(() =>
    engineInitConfig(product)
  );

  useEffect(() => {
    setSelections(engineInitConfig(product));
  }, [product.id]);

  const allGroups = useMemo(
    () => resolveProductCustomizationGroups(product),
    [product]
  );

  const ruleEvaluation = useMemo(
    () =>
      evaluateConfigurationRules(
        product.customization?.rules,
        selections,
        allGroups
      ),
    [product.customization?.rules, selections, allGroups]
  );

  const visibleGroups = useMemo(
    () => allGroups.filter(g => !ruleEvaluation.hiddenGroups.has(g.id)),
    [allGroups, ruleEvaluation.hiddenGroups]
  );

  const initializeConfiguration = useCallback(
    (targetProduct?: Product) => {
      setSelections(engineInitConfig(targetProduct || product));
    },
    [product]
  );

  const selectOption = useCallback(
    (groupId: string, optionId: string, quantity = 1) => {
      setSelections(prev =>
        engineSelectOption(product, prev, groupId, optionId, quantity)
      );
    },
    [product]
  );

  const setOptionValue = useCallback(
    (groupId: string, value: string | number) => {
      setSelections(prev =>
        engineSetOptionValue(product, prev, groupId, value)
      );
    },
    [product]
  );

  const removeOption = useCallback(
    (groupId: string, optionId?: string) => {
      setSelections(prev =>
        engineRemoveOption(product, prev, groupId, optionId)
      );
    },
    [product]
  );

  const resetConfiguration = useCallback(() => {
    setSelections(engineResetConfig(product));
  }, [product]);

  const isOptionAvailable = useCallback(
    (groupId: string, optionId: string) =>
      engineIsOptionAvailable(product, selections, groupId, optionId),
    [product, selections]
  );

  const isGroupRequired = useCallback(
    (groupId: string) => {
      const group = allGroups.find(g => g.id === groupId);
      return Boolean(group?.required || ruleEvaluation.requiredGroups.has(groupId));
    },
    [allGroups, ruleEvaluation.requiredGroups]
  );

  const priceBreakdown = useMemo(
    () => engineCalculatePrice(product, selections),
    [product, selections]
  );

  const summary = useMemo(
    () => engineGetSummary(product, selections),
    [product, selections]
  );

  const visualState = useMemo(
    () => engineGetVisualState(product, selections),
    [product, selections]
  );

  const configuration = useMemo(
    () => buildProductConfiguration(product, selections),
    [product, selections]
  );

  const calculatePrice = useCallback(
    () => priceBreakdown,
    [priceBreakdown]
  );

  const validateConfiguration = useCallback(
    () => engineValidateConfig(product, selections),
    [product, selections]
  );

  const getConfigurationSummary = useCallback(
    () => summary,
    [summary]
  );

  const getVisualState = useCallback(
    () => visualState,
    [visualState]
  );

  return {
    isCustomizable: hasProductCustomization(product),
    groups: visibleGroups,
    selections,
    priceBreakdown,
    summary,
    visualState,
    configuration,
    initializeConfiguration,
    selectOption,
    setOptionValue,
    removeOption,
    resetConfiguration,
    validateConfiguration,
    calculatePrice,
    getConfigurationSummary,
    isOptionAvailable,
    isGroupRequired,
    getVisualState
  };
}
