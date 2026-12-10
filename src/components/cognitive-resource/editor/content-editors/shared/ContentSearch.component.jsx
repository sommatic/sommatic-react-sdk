import React from 'react';
import styled from 'styled-components';
import { IconButton } from '@mui/material';
import { CloseOutlined as CloseIcon, SearchOutlined as SearchIcon } from '@mui/icons-material';

const Search = styled.label`
  display: flex;
  box-sizing: border-box;
  align-items: center;
  gap: 8px;
  height: 36px;
  margin: 0;
  padding: 0 6px 0 10px;
  border: 1px solid var(--sommatic-border, #e5e7eb);
  border-radius: 10px;
  background: var(--sommatic-bg-surface, #ffffff);
  color: var(--sommatic-text-secondary, #4b5563);
  transition: border-color 120ms ease;

  &:focus-within {
    border-color: #3a2e4f;
  }
`;

const SearchInput = styled.input`
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  font-size: 0.875rem;
  color: var(--sommatic-text-primary, #1f2937);

  &::placeholder {
    color: var(--sommatic-text-tertiary, #9ca3af);
  }
`;

// The search box above an editor's entries. Escape or the clear button empties it.
function ContentSearch({ query, onQueryChange, label, placeholder, clearLabel }) {
  return (
    <Search>
      <SearchIcon sx={{ fontSize: 18 }} />
      <SearchInput
        value={query}
        aria-label={label}
        placeholder={placeholder}
        onChange={(event) => onQueryChange(event.target.value)}
        onKeyDown={(event) => event.key === 'Escape' && onQueryChange('')}
      />
      {query && (
        <IconButton size="small" onClick={() => onQueryChange('')} aria-label={clearLabel} sx={{ padding: '4px' }}>
          <CloseIcon sx={{ fontSize: 16 }} />
        </IconButton>
      )}
    </Search>
  );
}

export default ContentSearch;
