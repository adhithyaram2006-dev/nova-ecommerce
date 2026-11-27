export type CustomizationControlType =
  | 'color'
  | 'swatch'
  | 'button'
  | 'dropdown'
  | 'radio'
  | 'checkbox'
  | 'quantity'
  | 'text'
  | 'image'
  | 'card';

export type CustomizationSelectionMode = 'single' | 'multiple' | 'value';

export interface ProductCustomizationOption {
  id: string;
  label: string;
  description?: string;
  value: string | number;
  image?: string;
  swatchColor?: string;
  priceAdjustment: number;
  compareAtAdjustment?: number;
  available: boolean;
  skuCode?: string;
  defaultSelected?: boolean;
  minQuantity?: number;
  maxQuantity?: number;
  metadata?: Record<string, string | number | boolean>;
}

export interface ProductCustomizationGroup {
  id: string;
  name: string;
  description?: string;
  type: CustomizationControlType;
  required: boolean;
  displayOrder: number;
  selectionMode: CustomizationSelectionMode;
  options: ProductCustomizationOption[];
  placeholder?: string;
  maxLength?: number;
  priceAdjustment?: number;
  helpText?: string;
}

export type ConfigurationConditionOperator =
  | 'equals'
  | 'not_equals'
  | 'includes'
  | 'not_includes'
  | 'has_value'
  | 'is_empty';

export interface ConfigurationRuleCondition {
  groupId: string;
  operator: ConfigurationConditionOperator;
  optionId?: string;
  value?: string | number | boolean;
}

export type ConfigurationEffectType =
  | 'disable_option'
  | 'require_group'
  | 'hide_group'
  | 'price_modifier'
  | 'set_visual'
  | 'auto_select';

export interface ConfigurationRuleEffect {
  type: ConfigurationEffectType;
  targetGroupId?: string;
  targetOptionId?: string;
  priceAdjustment?: number;
  compareAtAdjustment?: number;
  label?: string;
  visualKey?: string;
  reason?: string;
}

export interface ConfigurationRule {
  id: string;
  name?: string;
  description?: string;
  conditions: ConfigurationRuleCondition[];
  effects: ConfigurationRuleEffect[];
}

export interface Product360AssetConfig {
  frames: string[];
  initialFrame?: number;
  autoRotate?: boolean;
  rotationSpeed?: number;
  frameLabels?: Record<number, string>;
}

export interface Product3DAssetConfig {
  /** Path or URL to a real .glb or .gltf model */
  src: string;
  poster?: string;
  initialCameraPosition?: [number, number, number];
  autoRotate?: boolean;
  autoRotateSpeed?: number;
  /** Optional material overrides for configuration-driven 3D material transitions */
  materialOverrides?: Record<
    string,
    {
      color?: string;
      metalness?: number;
      roughness?: number;
    }
  >;
}

export interface ConfigurationVisual {
  key: string;
  label?: string;
  gallery?: string[];
  viewer360?: Product360AssetConfig;
  model3d?: Product3DAssetConfig;
  previewImage?: string;
}

export interface ProductVisuals {
  gallery?: string[];
  viewer360?: Product360AssetConfig;
  model3d?: Product3DAssetConfig;
  configurationVisuals?: Record<string, ConfigurationVisual>;
}

export interface ProductCustomizationSchema {
  enabled?: boolean;
  groups: ProductCustomizationGroup[];
  rules?: ConfigurationRule[];
}

export interface ConfigurationSelection {
  groupId: string;
  groupName: string;
  selectionMode: CustomizationSelectionMode;
  optionIds: string[];
  quantities?: Record<string, number>;
  customValue?: string | number;
}

export interface ConfigurationPriceAdjustment {
  id: string;
  source: 'option' | 'rule' | 'input';
  groupId?: string;
  groupName?: string;
  optionId?: string;
  label: string;
  amount: number;
  compareAtAmount?: number;
  quantity?: number;
}

export interface ConfigurationPriceBreakdown {
  basePrice: number;
  baseCompareAtPrice: number;
  adjustments: ConfigurationPriceAdjustment[];
  totalAdjustment: number;
  totalCompareAtAdjustment: number;
  finalPrice: number;
  finalCompareAtPrice: number;
}

export interface ConfigurationSummaryItem {
  groupId: string;
  groupName: string;
  displayValue: string;
  priceDelta: number;
  skuFragment?: string;
}

export interface ConfigurationValidationError {
  groupId: string;
  groupName: string;
  message: string;
}

export interface ConfigurationSummary {
  items: ConfigurationSummaryItem[];
  priceBreakdown: ConfigurationPriceBreakdown;
  resolvedSku: string;
  signature: string;
  isValid: boolean;
  validationErrors: ConfigurationValidationError[];
}

export interface ResolvedVisualState {
  activeVisualKey?: string;
  galleryImages: string[];
  viewer360?: Product360AssetConfig;
  model3d?: Product3DAssetConfig;
  has360: boolean;
  has3DModel: boolean;
  previewImage: string;
}

export interface ProductConfiguration {
  productId: string;
  selections: Record<string, ConfigurationSelection>;
  summary: ConfigurationSummary;
  visualKey?: string;
}
