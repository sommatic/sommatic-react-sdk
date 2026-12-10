import React, { useRef } from 'react';
import { IconButton, InputBase, Tooltip } from '@mui/material';
import { DeleteOutlined as DeleteIcon } from '@mui/icons-material';

import ListAddInput from '../list/ListAddInput.component.jsx';
import ManualGroupLabel from './ManualGroupLabel.component.jsx';
import { Group, ICON_BUTTON_SX, PLAIN_INPUT_SX, PrerequisiteList, PrerequisiteRow } from './ManualEditor.styles.js';

// What must be true before a section starts, listed like a taxonomy's subcategories. Items are added the way a list
// adds them: type in the field at the bottom and press Enter, or paste several lines. Enter on an item closes it and
// goes back to that field.
function ManualPrerequisites({ prerequisites, copy, onChange }) {
  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const addInputRef = useRef(null);
  const addCopy = {
    newItemLabel: copy.newPrerequisite,
    newItemPlaceholder: copy.newPrerequisitePlaceholder,
    pasteHint: copy.prerequisitePasteHint,
  };

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const changeAt = (index, value) => onChange(prerequisites.map((item, position) => (position === index ? value : item)));

  const removeAt = (index) => onChange(prerequisites.filter((item, position) => position !== index));

  const handleItemKeyDown = (event) => {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) {
      return;
    }
    event.preventDefault();
    event.currentTarget.blur();
    addInputRef.current?.focus();
  };

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <Group>
      <ManualGroupLabel label={copy.prerequisites} count={prerequisites.length} info={copy.prerequisitesInfo} />
      <PrerequisiteList>
        {prerequisites.map((item, index) => (
          <PrerequisiteRow key={index}>
            <InputBase
              value={item}
              onChange={(event) => changeAt(index, event.target.value)}
              onKeyDown={handleItemKeyDown}
              placeholder={copy.prerequisitePlaceholder}
              inputProps={{ 'aria-label': copy.prerequisites }}
              sx={PLAIN_INPUT_SX}
            />
            <Tooltip title={copy.removePrerequisite} arrow>
              <IconButton
                size="small"
                aria-label={copy.removePrerequisite}
                onClick={() => removeAt(index)}
                sx={{ ...ICON_BUTTON_SX, color: '#FB7185' }}
              >
                <DeleteIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Tooltip>
          </PrerequisiteRow>
        ))}
        <ListAddInput copy={addCopy} inputRef={addInputRef} onAdd={(lines) => onChange([...prerequisites, ...lines])} />
      </PrerequisiteList>
    </Group>
  );
}

export default ManualPrerequisites;
