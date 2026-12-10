import React, { useState } from 'react';
import { IconButton, ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material';
import { TagOutlined as IdentifierIcon, TuneOutlined as TuneIcon, ViewListOutlined as StructureIcon } from '@mui/icons-material';

import { BRAND_TINT_STRONG, menuPaperSx } from './policy.styles.js';

const iconSx = { fontSize: 18 };
const secondarySx = { fontSize: 11, color: 'var(--sommatic-text-secondary, #4b5563)' };

// The settings of the whole policy, in the content header: its structure and how rules are tagged.
function PolicySettingsMenu({ copy, format, identifier, onCustomize, onIdentifier }) {
  // -----------------------------------------------------
  // 3. UI States
  // -----------------------------------------------------
  const [anchor, setAnchor] = useState(null);

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const summary = format(copy.identifierSummary?.[identifier?.mode] || copy.identifierSummary?.none, {
    prefix: identifier?.prefix || '',
  });

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const runAndClose = (action) => () => {
    setAnchor(null);
    action();
  };

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <>
      <IconButton
        size="small"
        aria-label={copy.settings}
        title={copy.settings}
        aria-haspopup="menu"
        aria-expanded={Boolean(anchor)}
        onClick={(event) => setAnchor(event.currentTarget)}
        sx={anchor ? { bgcolor: BRAND_TINT_STRONG, color: '#3A2E4F' } : undefined}
      >
        <TuneIcon sx={iconSx} />
      </IconButton>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { ...menuPaperSx, minWidth: 250 } } }}
      >
        <MenuItem onClick={runAndClose(onCustomize)}>
          <ListItemIcon>
            <StructureIcon sx={iconSx} />
          </ListItemIcon>
          <ListItemText
            primary={copy.customizeStructure}
            secondary={copy.customizeStructureHint}
            secondaryTypographyProps={{ sx: secondarySx }}
          />
        </MenuItem>
        <MenuItem onClick={runAndClose(onIdentifier)}>
          <ListItemIcon>
            <IdentifierIcon sx={iconSx} />
          </ListItemIcon>
          <ListItemText
            primary={copy.ruleIdentifier}
            secondary={format(copy.identifierNow, { value: summary })}
            secondaryTypographyProps={{ sx: secondarySx }}
          />
        </MenuItem>
      </Menu>
    </>
  );
}

export default PolicySettingsMenu;
