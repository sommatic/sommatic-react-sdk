import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { Tabs, Tab } from '@mui/material';
import styled from 'styled-components';
import { useSommaticLabels } from '../../../i18n/SommaticLocale.context.jsx';

import ResizableSidePanel from '../../shared/resizable-panel/ResizableSidePanel.component.jsx';
import CognitiveResourceEditorHeader from './CognitiveResourceEditorHeader.component.jsx';
import CognitiveResourceContextPanel from './CognitiveResourceContextPanel.component.jsx';
import CognitiveResourcePreviewPanel from './CognitiveResourcePreviewPanel.component.jsx';
import CognitiveResourceValidationPanel from './CognitiveResourceValidationPanel.component.jsx';
import CognitiveResourceConfirmDialog from './CognitiveResourceConfirmDialog.component.jsx';
import CognitiveResourceVersionsDialog from './CognitiveResourceVersionsDialog.component.jsx';
import { sortVersions } from './cognitiveResourceVersions.utils.js';
import { rebaseDraft } from './cognitiveResourceDraft.utils.js';

import CognitiveResourceOverviewTab from './tabs/CognitiveResourceOverviewTab.component.jsx';
import CognitiveResourceContentTab from './tabs/CognitiveResourceContentTab.component.jsx';
import CognitiveResourceGovernanceTab from './tabs/CognitiveResourceGovernanceTab.component.jsx';
import CognitiveResourceUsageTab from './tabs/CognitiveResourceUsageTab.component.jsx';
import CognitiveResourceBindingsTab from './tabs/CognitiveResourceBindingsTab.component.jsx';

const EditorRoot = styled.section`
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--sommatic-bg-surface, #ffffff);
`;

const EditorBody = styled.section`
  flex: 1;
  overflow: hidden;
`;

const ScrollPane = styled.section`
  height: 100%;
  overflow-y: auto;
  padding: ${(props) => (props.$noPadding ? '0' : '0 20px')};
`;

const TabBar = styled.section`
  border-bottom: 1px solid var(--sommatic-border, #e5e7eb);
  background: var(--sommatic-bg-surface, #ffffff);
  padding: 0 20px;
`;

const VALID_TABS = ['overview', 'content', 'governance', 'usage', 'bindings'];

// The editor's side columns: widths and collapse state are remembered per browser.
const SIDE_PANELS = {
  navigation: {
    limits: { min: 180, max: 360, initial: 220, storageKey: 'sommatic.knowledgeEditor.navigationWidth' },
    collapsedKey: 'sommatic.knowledgeEditor.navigationCollapsed',
  },
  details: {
    limits: { min: 240, max: 520, initial: 300, storageKey: 'sommatic.knowledgeEditor.detailsWidth' },
    collapsedKey: 'sommatic.knowledgeEditor.detailsCollapsed',
  },
};

const fill = (template = '', panel = '') => template.replace('{panel}', panel);

// The host answers save and publish with `{ success }`; a host that answers nothing is taken as a success.
const succeeded = (result) => result?.success !== false;

// Only a saved change opens publishing: the backend raises the flag on every save and clears it on publish.
const hasUnpublishedChanges = (resource = {}) => resource.has_unpublished_changes === true;

function CognitiveResourceEditor({
  ui = {},
  apiKey = '',
  environment = 'production',
  onEvent,
  entitySelected = null,
  loadedResource = null,
  versions = [],
  renderAppSurface,
  directory,
  isPopupContext = false,
  setIsOpen,
}) {
  const { labels } = useSommaticLabels('cognitiveResource');
  const tabLabels = labels.tabs || {};
  const confirmCopy = labels.confirmDialogs || {};
  const common = labels.common || {};
  const sideLabels = labels.sidePanels || {};
  const navigationTitle = ui?.navigationLabel || labels.contextPanel?.navigation;
  const detailsTitle = ui?.detailsLabel || sideLabels.details;
  const panelLabelsOf = (title) => ({
    collapse: fill(sideLabels.hide, title),
    expand: fill(sideLabels.show, title),
    resize: fill(sideLabels.resize, title),
  });

  const [resource, setResource] = useState(entitySelected || {});
  const [bindings, setBindings] = useState(entitySelected?.bindings || []);
  const [activeTab, setActiveTab] = useState('content');
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  // The action keeps its value while the dialog closes, so the closing dialog never swaps its text.
  const [confirming, setConfirming] = useState('save');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const previousEntityRef = useRef(entitySelected);
  const isDirtyRef = useRef(false);

  const sortedVersions = useMemo(() => sortVersions(versions), [versions]);

  useEffect(() => {
    const previousEntity = previousEntityRef.current;
    previousEntityRef.current = entitySelected;

    if (!entitySelected) {
      return;
    }

    const isSameResource = Boolean(previousEntity?.id) && previousEntity.id === entitySelected.id;
    if (isSameResource && isDirtyRef.current) {
      setResource((draft) => rebaseDraft({ draft, previousEntity, nextEntity: entitySelected }));
      if (previousEntity.bindings !== entitySelected.bindings) {
        setBindings(entitySelected.bindings || []);
      }
      return;
    }

    setResource(entitySelected);
    setBindings(entitySelected.bindings || []);
    setIsDirty(false);
    setIsSaving(false);
  }, [entitySelected]);

  useEffect(() => {
    isDirtyRef.current = isDirty;
  }, [isDirty]);

  useEffect(() => {
    if (!loadedResource) {
      return;
    }

    const nextResource = { ...resource, ...loadedResource, id: resource?.id };
    setResource(nextResource);
    setIsDirty(true);
    emitEvent('cognitive-resource-editor::changed', { resource: nextResource, source: 'external-load' });
  }, [loadedResource]);

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const emitEvent = useCallback(
    async (action, payload = {}, error = null) => {
      if (!onEvent) {
        return;
      }

      return onEvent({
        action,
        namespace: 'sommatic',
        payload,
        error,
      });
    },
    [onEvent],
  );

  const handleResourceChange = useCallback(
    (nextResource) => {
      setResource(nextResource);
      setIsDirty(true);
      emitEvent('cognitive-resource-editor::changed', { resource: nextResource });
    },
    [emitEvent],
  );

  const saveResource = useCallback(async () => {
    setIsSaving(true);
    try {
      const result = await emitEvent('cognitive-resource-editor::save-requested', { resource, bindings });
      if (succeeded(result)) {
        setIsDirty(false);
      }
    } finally {
      setIsSaving(false);
    }
  }, [resource, bindings, emitEvent]);

  const publishResource = useCallback(
    async (description) => {
      setIsPublishing(true);
      try {
        await emitEvent('cognitive-resource-editor::publish-requested', { resource, bindings, description });
      } finally {
        setIsPublishing(false);
      }
    },
    [resource, bindings, emitEvent],
  );

  const confirmPendingAction = useCallback(
    (note) => {
      setIsConfirmOpen(false);

      if (confirming === 'save') {
        saveResource();
        return;
      }

      publishResource(note);
    },
    [confirming, saveResource, publishResource],
  );

  // Restoring loads the version's content as unsaved changes; saving and publishing it makes a new version.
  const handleRestoreVersion = useCallback(
    (version) => {
      setIsHistoryOpen(false);
      const nextResource = { ...resource, content: version.content };
      setResource(nextResource);
      setIsDirty(true);
      setActiveTab('content');
      emitEvent('cognitive-resource-editor::version-restored', { resource: nextResource, version });
    },
    [resource, emitEvent],
  );

  const handleBack = useCallback(() => {
    if (setIsOpen) {
      setIsOpen(false);
    }
    emitEvent('cognitive-resource-editor::closed', { isDirty });
  }, [setIsOpen, isDirty, emitEvent]);

  const handleTabChange = useCallback((tab) => {
    setActiveTab(tab);
  }, []);

  const handleAddBinding = useCallback(
    (binding) => {
      const nextBindings = [...bindings, binding];
      setBindings(nextBindings);
      setIsDirty(true);
      emitEvent('cognitive-resource-editor::binding-added', { binding });
    },
    [bindings, emitEvent],
  );

  const handleRemoveBinding = useCallback(
    (binding, index) => {
      const nextBindings = bindings.filter((_, i) => i !== index);
      setBindings(nextBindings);
      setIsDirty(true);
      emitEvent('cognitive-resource-editor::binding-removed', { binding });
    },
    [bindings, emitEvent],
  );

  const renderTab = () => {
    switch (activeTab) {
      case 'overview':
        return <CognitiveResourceOverviewTab resource={resource} onChange={handleResourceChange} ui={ui} />;
      case 'content':
        return (
          <CognitiveResourceContentTab
            resource={resource}
            onChange={handleResourceChange}
            renderAppSurface={renderAppSurface}
            directory={directory}
            ui={ui}
          />
        );
      case 'governance':
        return <CognitiveResourceGovernanceTab resource={resource} onChange={handleResourceChange} ui={ui} />;
      case 'usage':
        return <CognitiveResourceUsageTab resource={resource} onChange={handleResourceChange} ui={ui} />;
      case 'bindings':
        return (
          <CognitiveResourceBindingsTab
            resource={resource}
            bindings={bindings}
            onAddBinding={handleAddBinding}
            onRemoveBinding={handleRemoveBinding}
            ui={ui}
          />
        );
      default:
        return null;
    }
  };

  return (
    <EditorRoot>
      <CognitiveResourceEditorHeader
        resource={resource}
        isDirty={isDirty}
        isSaving={isSaving}
        isPublishing={isPublishing}
        canPublish={hasUnpublishedChanges(resource)}
        versions={sortedVersions}
        onSave={() => {
          setConfirming('save');
          setIsConfirmOpen(true);
        }}
        onPublish={() => {
          setConfirming('publish');
          setIsConfirmOpen(true);
        }}
        onRestoreVersion={handleRestoreVersion}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onBack={isPopupContext ? handleBack : undefined}
        ui={ui}
      />

      <EditorBody>
        <div className="d-flex h-100">
          <div className="d-none d-md-flex h-100">
            <ResizableSidePanel
              side="left"
              title={navigationTitle}
              limits={SIDE_PANELS.navigation.limits}
              collapsedKey={SIDE_PANELS.navigation.collapsedKey}
              labels={panelLabelsOf(navigationTitle)}
            >
              <CognitiveResourceContextPanel
                resource={resource}
                bindings={bindings}
                activeTab={activeTab}
                onTabChange={handleTabChange}
                ui={ui}
              />
            </ResizableSidePanel>
          </div>

          {/* Center editing surface */}
          <div className="flex-grow-1 h-100" style={{ minWidth: 0 }}>
            <ScrollPane>
              {/* Mobile tab bar — visible only on small screens */}
              <section className="d-block d-md-none mb-3">
                <Tabs
                  value={activeTab}
                  onChange={(_, val) => handleTabChange(val)}
                  variant="scrollable"
                  scrollButtons="auto"
                  sx={{
                    minHeight: 36,
                    '& .MuiTab-root': {
                      textTransform: 'none',
                      fontSize: '0.8rem',
                      minHeight: 36,
                      padding: '6px 12px',
                    },
                    '& .Mui-selected': {
                      color: '#3A2E4F',
                    },
                    '& .MuiTabs-indicator': {
                      backgroundColor: '#3A2E4F',
                    },
                  }}
                >
                  <Tab label={ui?.contentTabLabel || tabLabels.content} value="content" />
                  <Tab label={ui?.overviewTabLabel || tabLabels.overview} value="overview" />
                  <Tab label={ui?.governanceTabLabel || tabLabels.governance} value="governance" />
                  <Tab label={ui?.usageTabLabel || tabLabels.usage} value="usage" />
                  <Tab label={ui?.bindingsTabLabel || tabLabels.bindings} value="bindings" />
                </Tabs>
              </section>

              {renderTab()}
            </ScrollPane>
          </div>

          <div className="d-none d-md-flex h-100">
            <ResizableSidePanel
              side="right"
              title={detailsTitle}
              limits={SIDE_PANELS.details.limits}
              collapsedKey={SIDE_PANELS.details.collapsedKey}
              labels={panelLabelsOf(detailsTitle)}
            >
              <CognitiveResourcePreviewPanel resource={resource} ui={ui} />
              <CognitiveResourceValidationPanel resource={resource} bindings={bindings} ui={ui} />
            </ResizableSidePanel>
          </div>
        </div>
      </EditorBody>

      <CognitiveResourceConfirmDialog
        open={isConfirmOpen}
        title={confirming === 'publish' ? confirmCopy.publishTitle : confirmCopy.saveTitle}
        message={confirming === 'publish' ? confirmCopy.publishMessage : confirmCopy.saveMessage}
        confirmLabel={confirming === 'publish' ? confirmCopy.publishConfirm : confirmCopy.saveConfirm}
        cancelLabel={common.cancel}
        noteLabel={confirming === 'publish' ? confirmCopy.publishNote : undefined}
        notePlaceholder={confirmCopy.publishNotePlaceholder}
        onConfirm={confirmPendingAction}
        onClose={() => setIsConfirmOpen(false)}
      />

      <CognitiveResourceVersionsDialog
        open={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        versions={sortedVersions}
        resource={resource}
        onRestore={handleRestoreVersion}
        ui={ui}
      />
    </EditorRoot>
  );
}

export default CognitiveResourceEditor;
