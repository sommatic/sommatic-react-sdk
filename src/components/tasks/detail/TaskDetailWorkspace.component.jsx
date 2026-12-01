import React, { useState, useCallback, useEffect } from 'react';
import { Box, Tabs, Tab, Divider, IconButton, Tooltip } from '@mui/material';
import { DescriptionOutlined as DescriptionOutlinedIcon } from '@mui/icons-material';
import { OutputOutlined as OutputOutlinedIcon } from '@mui/icons-material';
import { History as HistoryIcon } from '@mui/icons-material';
import { Link as LinkIcon } from '@mui/icons-material';
import { Edit as EditIcon } from '@mui/icons-material';
import { openSnackbar } from '@link-loom/react-sdk';
import TaskDetailHeader from './TaskDetailHeader.component.jsx';
import TaskOverviewTab from './tabs/TaskOverviewTab.component.jsx';
import TaskEvidenceTab from './tabs/TaskEvidenceTab.component.jsx';
import TaskOutputTab from './tabs/TaskOutputTab.component.jsx';
import TaskActivityTab from './tabs/TaskActivityTab.component.jsx';
import HitlApprovalGate from './hitl/HitlApprovalGate.component.jsx';
import { useSommaticLabels } from '../../../i18n/SommaticLocale.context.jsx';

// ─── Theme tokens ─────────────────────────────────────────────────────────────

const T = {
  brandPrimary: '#3A2E4F',
  textPrimary: 'var(--sommatic-text-primary, #1F2937)',
  textSecondary: 'var(--sommatic-text-secondary, #6B7280)',
  textTertiary: 'var(--sommatic-text-tertiary, #9CA3AF)',
  border: 'var(--sommatic-border, #E5E7EB)',
  surfaceGray: 'var(--sommatic-bg-muted, #F9FAFB)',
};

// ─── Tab definitions (Evidence is the default so empty state is visible) ──────

const TABS = [
  { id: 'evidence', icon: DescriptionOutlinedIcon },
  { id: 'output', icon: OutputOutlinedIcon },
  { id: 'activity', icon: HistoryIcon },
];

// ─── Component ────────────────────────────────────────────────────────────────

export default function TaskDetailWorkspace({
  task,
  onTransition,
  onComplete,
  onOpenApp,
  onEvent,
  onClose,
  onToggleEdit,
  onCopyLink,
  CodeEditor,
  height,
  currentUser,
  onHitlComplete,
}) {
  const { labels } = useSommaticLabels('tasks');
  const copy = labels.detail.workspace;

  // Default to 'evidence' so the Evidence empty state is visible on first open
  const [activeTab, setActiveTab] = useState('evidence');

  // When a task has a HITL approval gate, the Output tab is hidden — the approval gate
  // is the only way to submit outputs and complete/reject the task.
  const hasHitl = !!task?.payload?.hitl;
  const visibleTabs = hasHitl ? TABS.filter((tab) => tab.id !== 'output') : TABS;

  // If the active tab is no longer visible (e.g. 'output' when approval gate is present),
  // fall back to the first visible tab.
  useEffect(() => {
    if (!visibleTabs.some((tab) => tab.id === activeTab) && visibleTabs.length > 0) {
      setActiveTab(visibleTabs[0].id);
    }
  }, [hasHitl, activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleTransition = useCallback(
    (transitionName) => {
      onTransition?.(transitionName);
      onEvent?.('task-detail::transition', { transition_name: transitionName, task_id: task?.id });
    },
    [onTransition, onEvent, task?.id]
  );

  const handleComplete = useCallback(
    (outputs) => {
      onComplete?.(outputs);
      onEvent?.('task-detail::complete', { task_id: task?.id, outputs });
    },
    [onComplete, onEvent, task?.id]
  );

  if (!task) {
    return (
      <Box sx={{ p: 4, textAlign: 'center', color: T.textSecondary, fontSize: '0.85rem' }}>
        {copy.noTaskSelected}
      </Box>
    );
  }

  const containerHeight = height || 680;

  function handleCopyLink() {
    if (onCopyLink) {
      onCopyLink(task);
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
    openSnackbar(copy.linkCopied, 'success');
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: containerHeight,
        overflow: 'hidden',
      }}
    >
      {/* ── Sticky breadcrumb bar ── */}
      <Box
        sx={{
          flexShrink: 0,
          padding: '17px 60px 12px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: `1px solid ${T.border}`,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: T.textTertiary, fontSize: '0.8rem' }}>
          <span>{copy.breadcrumbRoot}</span>
          <span style={{ color: T.textPrimary, fontWeight: 500 }}>{task?.title || copy.untitled}</span>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
          <Tooltip title={copy.copyLink}>
            <IconButton size="small" onClick={handleCopyLink} sx={{ color: T.textTertiary }}>
              <LinkIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
          {onToggleEdit && (
            <Tooltip title={copy.editTask}>
              <IconButton size="small" onClick={onToggleEdit} sx={{ color: T.textTertiary }}>
                <EditIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </Box>

      {/* ── Scrollable content area (everything below breadcrumb) ── */}
      <Box sx={{ flex: 1, overflowY: 'auto' }}>
        {/* ── Header (title, fields, transitions) ── */}
        <Box sx={{ px: 3, pt: 2, pb: 1 }}>
          <TaskDetailHeader
            task={task}
            onTransition={handleTransition}
            onToggleEdit={onToggleEdit}
          />
        </Box>

        <Divider sx={{ borderColor: T.border }} />

        {/* ── Overview section ── */}
        <Box sx={{ px: 3, pt: 2, pb: 1 }}>
          <TaskOverviewTab task={task} />
        </Box>

        {/* ── HITL Approval Gate (inline, only for claimed HITL tasks) ── */}
        {task?.payload?.hitl && (
          <>
            <Divider sx={{ borderColor: T.border }} />
            <Box sx={{ px: 3, pt: 2, pb: 1 }}>
              <HitlApprovalGate
                task={task}
                currentUser={currentUser}
                onComplete={onHitlComplete}
              />
            </Box>
          </>
        )}

        <Divider sx={{ borderColor: T.border }} />

        {/* ── Tab bar ── */}
        <Box sx={{ px: 3 }}>
          <Tabs
            value={activeTab}
            onChange={(_, newValue) => setActiveTab(newValue)}
            variant="scrollable"
            scrollButtons="auto"
            TabIndicatorProps={{ sx: { backgroundColor: T.brandPrimary } }}
            sx={{
              minHeight: 38,
              '& .MuiTab-root': {
                minHeight: 38,
                textTransform: 'none',
                fontSize: '0.82rem',
                fontWeight: 500,
                color: T.textSecondary,
                py: 0.5,
                '&.Mui-selected': {
                  color: T.brandPrimary,
                  fontWeight: 600,
                },
              },
            }}
          >
            {visibleTabs.map((tab) => {
              const IconComp = tab.icon;
              return (
                <Tab
                  key={tab.id}
                  value={tab.id}
                  label={copy.tabs[tab.id]}
                  icon={<IconComp sx={{ fontSize: 15 }} />}
                  iconPosition="start"
                  sx={{ gap: 0.5, px: 1.5 }}
                />
              );
            })}
          </Tabs>
        </Box>

        <Divider sx={{ borderColor: T.border }} />

        {/* ── Tab content ── */}
        <Box sx={{ px: 3, py: 2 }}>
          {activeTab === 'evidence' && <TaskEvidenceTab task={task} />}
          {activeTab === 'output' && (
            <TaskOutputTab
              task={task}
              onComplete={handleComplete}
              onOpenApp={onOpenApp}
              CodeEditor={CodeEditor}
            />
          )}
          {activeTab === 'activity' && <TaskActivityTab task={task} />}
        </Box>
      </Box>
    </Box>
  );
}
