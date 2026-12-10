import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import styled from 'styled-components';
import { WarningAmberOutlined as WarningIcon } from '@mui/icons-material';
import { useSommaticLabels } from '../../../../i18n/SommaticLocale.context.jsx';

import ContentHeader from './shared/ContentHeader.component.jsx';
import AppSurfaceFrame from './shared/AppSurfaceFrame.component.jsx';
import DocumentAiCard from './document/DocumentAiCard.component.jsx';
import documentModel, { DOCUMENT_SECTION_IDS } from './models/document.model.js';
import { blockAnchor } from '../../cognitiveResource.utils.js';
import { fileRefFromDrive } from './document/document.utils.js';

const Intro = styled.p`
  margin: -8px 0 16px;
  font-size: 0.8rem;
  color: var(--sommatic-text-secondary, #6b7280);
`;

const Sections = styled.section`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const FileSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: 8px;
  scroll-margin-top: 16px;
`;

const Notice = styled.p`
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin: 0;
  padding: 8px 10px;
  border-radius: 6px;
  background: color-mix(in srgb, var(--ll-color-warning, #f59e0b) 12%, transparent);
  color: var(--ll-color-warning-dark, #92400e);
  font-size: 0.75rem;
  line-height: 1.4;
`;

const DRIVE_SLUG = 'stoneos-drive';

// A document is a file in the organization's storage. Drive, embedded in its attach mode and scoped to this
// resource's folder, previews, uploads and replaces it; the editor only keeps the reference Drive answers with.
function DocumentResourceEditor({ resource = {}, content = {}, onChange, modeToggle, renderAppSurface, ui = {} }) {
  // -----------------------------------------------------
  // 1. Hooks
  // -----------------------------------------------------
  const { labels } = useSommaticLabels('cognitiveResource');
  const copy = labels.documentEditor || {};

  // -----------------------------------------------------
  // 2. Models / State
  // -----------------------------------------------------
  const documentContent = useMemo(() => documentModel.normalize(content) || documentModel.empty(), [content]);
  const fileRef = documentContent.file_ref;
  // Drive opens once with the file it should show; it reopens only when the file changes from outside it.
  const [driveSession, setDriveSession] = useState(() => ({ revision: 0, fileId: fileRef.storage_key }));

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const lastKnownKeyRef = useRef(fileRef.storage_key);
  const outputHandlerRef = useRef(null);
  const folderPath = `Sommatic/Knowledge/${resource.id}`;
  const inputPayload = useMemo(
    () => ({ mode: 'attach', space: 'organization-library', folder_path: folderPath, file_id: driveSession.fileId || undefined }),
    [folderPath, driveSession],
  );
  const showsLegacyUrl = Boolean(fileRef.storage_url && !fileRef.storage_key);

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  outputHandlerRef.current = (payload) => {
    const file = payload?.file;
    if (!file?.id) {
      return;
    }
    lastKnownKeyRef.current = file.id;
    onChange?.({ ...documentContent, file_ref: fileRefFromDrive(file) });
  };

  // Stable for the embedded app's whole session: Drive may answer several times while it stays open.
  const handleDriveOutput = useCallback((payload) => outputHandlerRef.current(payload), []);

  // -----------------------------------------------------
  // 6. Lifecycle
  // -----------------------------------------------------
  useEffect(() => {
    if (fileRef.storage_key === lastKnownKeyRef.current) {
      return;
    }
    lastKnownKeyRef.current = fileRef.storage_key;
    setDriveSession((current) => ({ revision: current.revision + 1, fileId: fileRef.storage_key }));
  }, [fileRef.storage_key]);

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <section>
      <ContentHeader title={ui?.title || labels.tabs?.content} modeToggle={modeToggle} />
      <Intro>{copy.intro}</Intro>
      <Sections>
        <FileSection id={blockAnchor(DOCUMENT_SECTION_IDS.file)} aria-label={copy.fileSection}>
          {showsLegacyUrl && (
            <Notice>
              <WarningIcon sx={{ fontSize: 14, mt: '1px' }} />
              {copy.legacyUrl}
            </Notice>
          )}
          <AppSurfaceFrame
            key={driveSession.revision}
            renderAppSurface={renderAppSurface}
            appSlug={DRIVE_SLUG}
            appName={copy.driveName}
            launchMode="task"
            routePath="/"
            inputPayload={inputPayload}
            onOutput={handleDriveOutput}
          />
        </FileSection>
        <DocumentAiCard fileRef={fileRef} />
      </Sections>
    </section>
  );
}

export default DocumentResourceEditor;
