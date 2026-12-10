import React from 'react';
import styled from 'styled-components';
import { Button } from '@mui/material';
import { UnfoldLessOutlined as UnfoldLessOutlinedIcon, UnfoldMoreOutlined as UnfoldMoreOutlinedIcon } from '@mui/icons-material';

import ContentSearch from './ContentSearch.component.jsx';

const Bar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;

  & > label {
    flex: 1 1 260px;
  }
`;

const Folding = styled.div`
  display: flex;
  align-items: center;
  gap: 2px;
  height: 36px;
`;

const FOLD_BUTTON_SX = {
  textTransform: 'none',
  fontSize: '0.8rem',
  fontWeight: 500,
  color: 'var(--sommatic-text-secondary, #4B5563)',
  '&:hover': { backgroundColor: 'rgba(58, 46, 79, 0.06)', color: '#3A2E4F' },
};

// Search and folding for an editor's entries, above them, on one line of the same height.
function ContentToolbar({ query, onQueryChange, canExpand, canCollapse, onExpandAll, onCollapseAll, copy = {} }) {
  return (
    <Bar>
      <ContentSearch
        query={query}
        onQueryChange={onQueryChange}
        label={copy.searchLabel}
        placeholder={copy.searchPlaceholder}
        clearLabel={copy.clearSearch}
      />
      <Folding>
        <Button
          size="small"
          onClick={onExpandAll}
          disabled={!canExpand}
          startIcon={<UnfoldMoreOutlinedIcon />}
          sx={FOLD_BUTTON_SX}
        >
          {copy.expandAll}
        </Button>
        <Button
          size="small"
          onClick={onCollapseAll}
          disabled={!canCollapse}
          startIcon={<UnfoldLessOutlinedIcon />}
          sx={FOLD_BUTTON_SX}
        >
          {copy.collapseAll}
        </Button>
      </Folding>
    </Bar>
  );
}

export default ContentToolbar;
