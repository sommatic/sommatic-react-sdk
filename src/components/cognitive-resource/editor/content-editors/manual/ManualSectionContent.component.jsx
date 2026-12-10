import React, { useState } from 'react';
import { IconButton, Tooltip } from '@mui/material';
import { OpenInFullOutlined as OpenInFullIcon } from '@mui/icons-material';

import { SortableList } from '../../../../shared/sortable/index.js';
import DescriptionEditor from '../shared/DescriptionEditor.component.jsx';
import DescriptionPlaceholder from '../shared/DescriptionPlaceholder.component.jsx';
import ManualCallout from './ManualCallout.component.jsx';
import ManualGroupLabel from './ManualGroupLabel.component.jsx';
import ManualPrerequisites from './ManualPrerequisites.component.jsx';
import ManualProcedure from './ManualProcedure.component.jsx';
import { newCallout, newProcedure, replaceById, withoutId } from './manualEditor.helpers.js';
import { FieldLabelRow, Group, ICON_BUTTON_SX } from './ManualEditor.styles.js';

/**
 * What a section holds, in order: prerequisites, description, procedures and callouts. Each group is labeled with its
 * count and an info icon and ends with its add control, as a taxonomy category ends with "Add subcategory". It renders
 * inline under the section and inside the section's larger editor; `onOpenDescription` is left out where the
 * description is already roomy.
 */
function ManualSectionContent({
  section,
  idPrefix,
  directory,
  copy,
  sortableLabels,
  format,
  onChange,
  onOpenDescription,
  onDeleteProcedure,
}) {
  // -----------------------------------------------------
  // 3. UI States
  // -----------------------------------------------------
  const [focusId, setFocusId] = useState(null);
  const [descriptionRequested, setDescriptionRequested] = useState(false);

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const showDescription = Boolean(section.body.trim()) || descriptionRequested;

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const change = (field, value) => onChange({ ...section, [field]: value });

  const addEntry = (field, entry) => {
    setFocusId(entry.id);
    change(field, [...section[field], entry]);
  };

  const renderProcedure = ({ item, handleProps, isDragging, isOverlay }) => (
    <ManualProcedure
      procedure={item}
      directory={directory}
      copy={copy}
      sortableLabels={sortableLabels}
      format={format}
      handleProps={handleProps}
      compact={isDragging || isOverlay}
      isOverlay={isOverlay}
      autoFocus={item.id === focusId}
      onChange={(next) => change('procedures', replaceById(section.procedures, item.id, next))}
      onDelete={() => onDeleteProcedure(item, () => change('procedures', withoutId(section.procedures, item.id)))}
    />
  );

  const renderCallout = ({ item, handleProps, isDragging, isOverlay }) => (
    <ManualCallout
      callout={item}
      copy={copy}
      format={format}
      gripLabel={sortableLabels.grip}
      handleProps={handleProps}
      compact={isDragging || isOverlay}
      isOverlay={isOverlay}
      autoFocus={item.id === focusId}
      onChange={(next) => change('callouts', replaceById(section.callouts, item.id, next))}
      onDelete={() => change('callouts', withoutId(section.callouts, item.id))}
    />
  );

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <>
      <ManualPrerequisites
        prerequisites={section.prerequisites}
        copy={copy}
        onChange={(prerequisites) => change('prerequisites', prerequisites)}
      />

      {showDescription ? (
        <div>
          <FieldLabelRow>
            <span>{copy.body}</span>
            {onOpenDescription && (
              <Tooltip title={copy.expandBody} arrow>
                <IconButton size="small" onClick={onOpenDescription} aria-label={copy.expandBody} sx={ICON_BUTTON_SX}>
                  <OpenInFullIcon sx={{ fontSize: 14 }} />
                </IconButton>
              </Tooltip>
            )}
          </FieldLabelRow>
          <DescriptionEditor
            id={`${idPrefix}-body-${section.id}`}
            value={section.body}
            onChange={(body) => change('body', body)}
            minRows={3}
            hint={copy.descriptionHint}
          />
        </div>
      ) : (
        <DescriptionPlaceholder label={copy.addBody} hint={copy.descriptionHint} onClick={() => setDescriptionRequested(true)} />
      )}

      <Group>
        <ManualGroupLabel label={copy.procedures} count={section.procedures.length} info={copy.proceduresInfo} />
        {section.procedures.length > 0 && (
          <SortableList
            items={section.procedures}
            nameOf={(procedure) => procedure?.title || copy.untitledProcedure}
            onReorder={(next) => change('procedures', next)}
            renderItem={renderProcedure}
            labels={sortableLabels}
          />
        )}
        <DescriptionPlaceholder label={copy.addProcedure} onClick={() => addEntry('procedures', newProcedure())} compact />
      </Group>

      <Group>
        <ManualGroupLabel label={copy.callouts} count={section.callouts.length} info={copy.calloutsInfo} />
        {section.callouts.length > 0 && (
          <SortableList
            items={section.callouts}
            nameOf={(callout) => (callout ? copy.calloutKinds[callout.kind] : '')}
            onReorder={(next) => change('callouts', next)}
            renderItem={renderCallout}
            labels={sortableLabels}
          />
        )}
        <DescriptionPlaceholder label={copy.addCallout} onClick={() => addEntry('callouts', newCallout())} compact />
      </Group>
    </>
  );
}

export default ManualSectionContent;
