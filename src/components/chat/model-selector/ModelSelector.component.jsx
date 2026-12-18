import React, { useState } from 'react';
import styled from 'styled-components';
import { Button, Divider, Menu, MenuItem } from '@mui/material';
import {
  CheckOutlined as CheckOutlinedIcon,
  ChevronRightOutlined as ChevronRightOutlinedIcon,
  KeyboardArrowDownOutlined as KeyboardArrowDownOutlinedIcon,
} from '@mui/icons-material';

import { useSommaticLabels } from '../../../i18n/SommaticLocale.context.jsx';

const VISIBLE_MODELS = 4;

const TriggerButton = styled(Button)`
  min-width: 0 !important;
  padding: 1px 2px 1px 6px !important;
  border-radius: 6px !important;
  text-transform: none !important;
  font-size: 0.7rem !important;
  font-weight: 500 !important;
  line-height: 1.6 !important;
  color: var(--sommatic-text-secondary, rgba(0, 0, 0, 0.5)) !important;

  & .MuiButton-endIcon {
    margin-left: 2px;
  }

  & .MuiButton-endIcon svg {
    font-size: 14px;
  }

  &:hover {
    background-color: var(--sommatic-bg-hover, rgba(0, 0, 0, 0.04)) !important;
  }
`;

const TriggerLabel = styled.span`
  max-width: 110px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const ModelMenu = styled(Menu)`
  z-index: 1500 !important;

  & .MuiPaper-root {
    min-width: 150px;
    max-width: 220px;
    border-radius: 10px;
    border: 1px solid var(--sommatic-border, rgba(0, 0, 0, 0.07));
    box-shadow:
      0 10px 30px rgba(17, 17, 26, 0.08),
      0 3px 10px rgba(17, 17, 26, 0.05);
  }

  & .MuiList-root {
    padding: 3px;
  }

  & .MuiMenuItem-root {
    gap: 6px;
    min-height: 0;
    padding: 3px 6px;
    border-radius: 6px;
    font-size: 0.72rem;
    line-height: 1.4;
    color: var(--sommatic-text-primary, #1f2937);
  }

  & .MuiDivider-root {
    margin: 2px 0;
  }
`;

const SubMenu = styled(ModelMenu)`
  z-index: 1510 !important;
`;

const CheckSlot = styled.span`
  display: inline-flex;
  width: 14px;
  flex-shrink: 0;
  color: var(--sommatic-text-primary, #1f2937);

  & svg {
    font-size: 14px;
  }
`;

const ItemLabel = styled.span`
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  & small {
    display: block;
    font-size: 0.65rem;
    color: var(--sommatic-text-tertiary, #9ca3af);
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

const TrailingIcon = styled.span`
  display: inline-flex;
  color: var(--sommatic-text-secondary, rgba(0, 0, 0, 0.5));

  & svg {
    font-size: 14px;
  }
`;

function ModelSelectorComponent({ providers = [], modelSelected, defaultProvider, isAuto, onSelectAuto, onSelectModel }) {
  // -----------------------------------------------------
  // 1. Hooks
  // -----------------------------------------------------
  const { labels } = useSommaticLabels('chat');
  const copy = labels.cognitiveEntry;

  // -----------------------------------------------------
  // 3. UI States
  // -----------------------------------------------------
  const [anchorMenu, setAnchorMenu] = useState(null);
  const [anchorMore, setAnchorMore] = useState(null);

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const visibleProviders = providers.slice(0, VISIBLE_MODELS);
  const overflowProviders = providers.slice(VISIBLE_MODELS);
  const isOverflowSelected = !isAuto && overflowProviders.some((provider) => provider.id === modelSelected?.id);

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const providerName = (provider) => provider?.name || provider?.model_identifier || copy.providerFallback;

  const closeMenus = () => {
    setAnchorMore(null);
    setAnchorMenu(null);
  };

  const handleSelectAuto = () => {
    closeMenus();
    onSelectAuto?.();
  };

  const handleSelectModel = (provider) => {
    closeMenus();
    onSelectModel?.(provider);
  };

  const renderModelItem = (provider) => {
    const isSelected = !isAuto && provider.id === modelSelected?.id;
    return (
      <MenuItem key={provider.id} selected={isSelected} onClick={() => handleSelectModel(provider)}>
        <CheckSlot>{isSelected && <CheckOutlinedIcon />}</CheckSlot>
        <ItemLabel>{providerName(provider)}</ItemLabel>
      </MenuItem>
    );
  };

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <>
      <TriggerButton
        variant="text"
        size="small"
        aria-haspopup="true"
        aria-label={copy.modelMenu}
        title={copy.modelMenu}
        onClick={(event) => setAnchorMenu(event.currentTarget)}
        endIcon={<KeyboardArrowDownOutlinedIcon />}
      >
        <TriggerLabel>{isAuto ? copy.modelAuto : providerName(modelSelected)}</TriggerLabel>
      </TriggerButton>

      <ModelMenu
        anchorEl={anchorMenu}
        open={Boolean(anchorMenu)}
        onClose={closeMenus}
        disableScrollLock={true}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        slotProps={{ list: { dense: true, 'aria-label': copy.modelMenu } }}
      >
        <MenuItem selected={isAuto} onClick={handleSelectAuto}>
          <CheckSlot>{isAuto && <CheckOutlinedIcon />}</CheckSlot>
          <ItemLabel>
            {copy.modelAuto}
            {defaultProvider && <small>{providerName(defaultProvider)}</small>}
          </ItemLabel>
        </MenuItem>

        <Divider />

        {visibleProviders.map(renderModelItem)}

        {overflowProviders.length > 0 && (
          <MenuItem
            selected={isOverflowSelected}
            aria-haspopup="true"
            onClick={(event) => setAnchorMore(event.currentTarget)}
            onMouseEnter={(event) => setAnchorMore(event.currentTarget)}
          >
            <CheckSlot>{isOverflowSelected && <CheckOutlinedIcon />}</CheckSlot>
            <ItemLabel>{copy.moreModels}</ItemLabel>
            <TrailingIcon>
              <ChevronRightOutlinedIcon />
            </TrailingIcon>
          </MenuItem>
        )}
      </ModelMenu>

      <SubMenu
        anchorEl={anchorMore}
        open={Boolean(anchorMore)}
        onClose={() => setAnchorMore(null)}
        disableScrollLock={true}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{ list: { dense: true, 'aria-label': copy.moreModels } }}
      >
        {overflowProviders.map(renderModelItem)}
      </SubMenu>
    </>
  );
}

export default ModelSelectorComponent;
