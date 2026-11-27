import React from 'react';
import { UseProductConfiguratorReturn } from '../useProductConfigurator';
import { ConfigurationGroup } from './ConfigurationGroup';
import { ConfigurationSummary } from './ConfigurationSummary';

export interface ProductConfiguratorProps {
  configurator: UseProductConfiguratorReturn;
  showSummary?: boolean;
}

export const ProductConfigurator: React.FC<ProductConfiguratorProps> = ({
  configurator,
  showSummary = true
}) => {
  const {
    groups,
    selections,
    summary,
    isOptionAvailable,
    isGroupRequired,
    selectOption,
    setOptionValue,
    resetConfiguration
  } = configurator;

  if (groups.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6" aria-label="Product Customization Controls">
      <div className="space-y-5">
        {groups.map(group => (
          <ConfigurationGroup
            key={group.id}
            group={group}
            selection={selections[group.id]}
            isRequired={isGroupRequired(group.id)}
            isOptionAvailable={isOptionAvailable}
            onSelectOption={selectOption}
            onSetOptionValue={setOptionValue}
          />
        ))}
      </div>

      {showSummary && (
        <ConfigurationSummary
          summary={summary}
          onReset={resetConfiguration}
        />
      )}
    </div>
  );
};
