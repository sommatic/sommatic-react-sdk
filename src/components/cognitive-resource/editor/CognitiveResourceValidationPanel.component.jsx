import React from 'react';
import { WarningAmberOutlined as WarningAmberOutlinedIcon } from '@mui/icons-material';
import { CheckCircleOutline as CheckCircleOutlineIcon } from '@mui/icons-material';
import { ErrorOutline as ErrorOutlineIcon } from '@mui/icons-material';
import styled from 'styled-components';
import { useSommaticLabels } from '../../../i18n/SommaticLocale.context.jsx';
import { typeNameOf } from '../cognitiveResource.utils.js';
import { isCustomListContent } from './content-editors/models/list.model.js';
import { isCustomTaxonomyContent } from './content-editors/models/taxonomy.model.js';

const PanelContainer = styled.section`
  padding: 16px;
  border-top: 1px solid var(--sommatic-border, #e5e7eb);
`;

const PanelTitle = styled.h6`
  font-weight: 600;
  font-size: 0.8rem;
  color: var(--sommatic-text-primary, #374151);
  margin: 0 0 12px 0;
`;

const ValidationItem = styled.article`
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 6px;
  margin-bottom: 6px;
  font-size: 0.75rem;
  line-height: 1.4;
  background: ${(props) => {
    if (props.$severity === 'error') return '#FEF2F2';
    if (props.$severity === 'warning') return '#FFFBEB';
    return '#F0FDF4';
  }};
  color: ${(props) => {
    if (props.$severity === 'error') return '#991B1B';
    if (props.$severity === 'warning') return '#92400E';
    return '#166534';
  }};
`;

const AllClearCard = styled.article`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  border-radius: 8px;
  background: #f0fdf4;
  color: #166534;
  font-size: 0.8rem;
  font-weight: 500;
`;

const SEVERITY_ICONS = {
  error: ErrorOutlineIcon,
  warning: WarningAmberOutlinedIcon,
  info: CheckCircleOutlineIcon,
};

function computeValidations(resource, bindings, copy) {
  const warnings = [];

  if (!resource.name) {
    warnings.push({ severity: 'error', message: copy.nameRequired });
  }

  if (!resource.resource_type) {
    warnings.push({ severity: 'error', message: copy.typeRequired });
  }

  if (!resource.description) {
    warnings.push({ severity: 'warning', message: copy.descriptionRecommended });
  }

  const content = resource.content || {};
  const resourceType = typeNameOf(resource.resource_type);

  if (['text', 'manual', 'policy'].includes(resourceType) && !content.text) {
    warnings.push({ severity: 'warning', message: copy.contentEmpty });
  }

  if (['list'].includes(resourceType) && !isCustomListContent(content)) {
    const items = content.structured_data?.items || [];
    if (items.length === 0) {
      warnings.push({ severity: 'warning', message: copy.noListItems });
    }
  }

  if (['taxonomy'].includes(resourceType) && !isCustomTaxonomyContent(content)) {
    const categories = content.structured_data?.categories || [];
    if (categories.length === 0) {
      warnings.push({ severity: 'warning', message: copy.noTaxonomyCategories });
    }
  }

  if (['document'].includes(resourceType) && !content.file_ref?.file_name) {
    warnings.push({ severity: 'warning', message: copy.noFile });
  }

  if (!resource.governance?.owner_user_id && !resource.governance?.owner_team_id) {
    warnings.push({ severity: 'warning', message: copy.noOwner });
  }

  if (Array.isArray(bindings) && bindings.length === 0) {
    warnings.push({ severity: 'info', message: copy.noBindings });
  }

  return warnings;
}

function CognitiveResourceValidationPanel({ resource = {}, bindings = [], ui = {} }) {
  const { labels } = useSommaticLabels('cognitiveResource');
  const copy = labels.validationPanel || {};

  const validations = computeValidations(resource, bindings, { ...copy, noFile: labels.common?.noFile });

  return (
    <PanelContainer>
      <PanelTitle>{ui?.validationTitle || copy.title}</PanelTitle>

      {validations.length === 0 ? (
        <AllClearCard>
          <CheckCircleOutlineIcon sx={{ fontSize: 18 }} />
          {ui?.allClearLabel || copy.allClear}
        </AllClearCard>
      ) : (
        validations.map((item, index) => {
          const Icon = SEVERITY_ICONS[item.severity] || WarningAmberOutlinedIcon;
          return (
            <ValidationItem key={index} $severity={item.severity}>
              <Icon sx={{ fontSize: 16, flexShrink: 0, marginTop: '1px' }} />
              <span>{item.message}</span>
            </ValidationItem>
          );
        })
      )}
    </PanelContainer>
  );
}

export default CognitiveResourceValidationPanel;
