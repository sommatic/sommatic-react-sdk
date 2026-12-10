import React from 'react';
import styled from 'styled-components';
import { Tooltip } from '@mui/material';
import { WarningAmberOutlined as WarningAmberOutlinedIcon } from '@mui/icons-material';

const Chip = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 22px;
  max-width: 220px;
  padding: 0 8px;
  border-radius: 999px;
  background: #fef3c7;
  color: #92400e;
  font-size: 0.72rem;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex-shrink: 0;
`;

const textOfIssue = (issue, copy, format) => {
  if (issue.kind === 'category') {
    return copy.repeatedCategory;
  }
  if (issue.kind === 'sibling') {
    return copy.repeatedSubcategory;
  }
  if (issue.kind === 'elsewhere') {
    return format(copy.alsoIn, { category: issue.category || copy.unnamedCategory });
  }
  return copy.alsoCategory;
};

// Why a name may confuse a classifier: it repeats a category, a sibling, a subcategory elsewhere, or a category name.
function TaxonomyIssueChip({ issue, copy = {}, format }) {
  if (!issue) {
    return null;
  }

  return (
    <Tooltip title={copy.confusionHint} arrow>
      <Chip>
        <WarningAmberOutlinedIcon sx={{ fontSize: 13 }} />
        {textOfIssue(issue, copy, format)}
      </Chip>
    </Tooltip>
  );
}

export default TaxonomyIssueChip;
