import React, { useState } from 'react';
import { Divider, IconButton, ListItemIcon, ListItemText, ListSubheader, Menu, MenuItem } from '@mui/material';
import { CheckOutlined as CheckIcon, MoreVertOutlined as MoreIcon } from '@mui/icons-material';

import { ICON_BUTTON_SX } from './ManualEditor.styles.js';

const DANGER_COLOR = 'var(--ll-color-error-dark, #B42318)';

/**
 * The ⋮ of one block. `items` is a list of `{ key, label, icon, onClick, danger, selected }`, `{ divider: true }` or
 * `{ subheader }`; an entry with `selected` shows a check, so the menu also picks one value among a few.
 */
function ManualItemMenu({ label, items = [] }) {
  // -----------------------------------------------------
  // 3. UI States
  // -----------------------------------------------------
  const [anchor, setAnchor] = useState(null);

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const choose = (item) => {
    setAnchor(null);
    item.onClick?.();
  };

  const renderEntry = (item, index) => {
    if (item.divider) {
      return <Divider key={`divider-${index}`} sx={{ my: 0.5 }} />;
    }
    if (item.subheader) {
      return (
        <ListSubheader
          key={`subheader-${index}`}
          sx={{ lineHeight: '28px', fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase' }}
        >
          {item.subheader}
        </ListSubheader>
      );
    }

    const Icon = item.selected ? CheckIcon : item.icon;
    const color = item.danger ? DANGER_COLOR : 'inherit';
    return (
      <MenuItem
        key={item.key}
        onClick={() => choose(item)}
        selected={item.selected}
        sx={{ fontSize: '0.85rem', minHeight: 34, color }}
      >
        <ListItemIcon sx={{ minWidth: 30, color }}>{Icon && <Icon sx={{ fontSize: 18 }} />}</ListItemIcon>
        <ListItemText primaryTypographyProps={{ fontSize: '0.85rem' }}>{item.label}</ListItemText>
      </MenuItem>
    );
  };

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <>
      <IconButton
        size="small"
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        onClick={(event) => setAnchor(event.currentTarget)}
        sx={ICON_BUTTON_SX}
      >
        <MoreIcon sx={{ fontSize: 18 }} />
      </IconButton>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { minWidth: 180, borderRadius: '8px' } } }}
      >
        {items.map(renderEntry)}
      </Menu>
    </>
  );
}

export default ManualItemMenu;
