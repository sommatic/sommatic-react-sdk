import React, { useMemo, useState } from 'react';
import {
  Box,
  Typography,
  Chip,
  IconButton,
  Tooltip,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import { Person as PersonIcon } from '@mui/icons-material';
import { Group as GroupIcon } from '@mui/icons-material';
import { CalendarToday as CalendarTodayIcon } from '@mui/icons-material';
import { Label as LabelIcon } from '@mui/icons-material';
import { InfoOutlined as InfoOutlinedIcon } from '@mui/icons-material';
import { AccessTime as AccessTimeIcon } from '@mui/icons-material';
import { FolderOutlined as FolderOutlinedIcon } from '@mui/icons-material';
import { EventOutlined as EventOutlinedIcon } from '@mui/icons-material';
import { WarningAmber as WarningAmberIcon } from '@mui/icons-material';
import { MoreVert as MoreVertIcon } from '@mui/icons-material';
import { PersonAddAlt1 as PersonAddAlt1Icon } from '@mui/icons-material';
import { PlayArrow as PlayArrowIcon } from '@mui/icons-material';
import { PlayCircle as PlayCircleIcon } from '@mui/icons-material';
import { CheckCircle as CheckCircleIcon } from '@mui/icons-material';
import { Cancel as CancelIcon } from '@mui/icons-material';
import { useSommaticLabels } from '../../../i18n/SommaticLocale.context.jsx';

// ─── Theme tokens ─────────────────────────────────────────────────────────────

const T = {
  brandPrimary: '#3A2E4F',
  success: '#30BBB7',
  error: '#FB7185',
  warning: '#F59E0B',
  purple: '#8B5CF6',
  textPrimary: 'var(--sommatic-text-primary, #1F2937)',
  textSecondary: 'var(--sommatic-text-secondary, #6B7280)',
  textTertiary: 'var(--sommatic-text-tertiary, #9CA3AF)',
  surfaceGray: 'var(--sommatic-bg-muted, #F9FAFB)',
  border: 'var(--sommatic-border, #E5E7EB)',
};

// ─── SLA countdown ────────────────────────────────────────────────────────────

function formatSlaCountdown(dueAt, copy, format) {
  if (!dueAt) return null;

  const now = Date.now();
  const due = Number(dueAt);
  const diff = due - now;
  const absDiff = Math.abs(diff);

  const hours = Math.floor(absDiff / 3600000);
  const minutes = Math.floor((absDiff % 3600000) / 60000);

  // Overdue
  if (diff < 0) {
    const text =
      hours > 24
        ? format(copy.overdueByDays, { days: Math.floor(hours / 24) })
        : format(copy.overdueByHours, { hours, minutes });
    return { text, severity: 'error' };
  }

  // < 2h remaining → red danger
  if (diff < 2 * 3600000) {
    return { text: format(copy.dueInHours, { hours, minutes }), severity: 'error' };
  }

  // 2h – 12h remaining → yellow warning
  if (diff < 12 * 3600000) {
    return { text: format(copy.dueInHours, { hours, minutes }), severity: 'warning' };
  }

  // > 12h remaining → green success
  if (hours >= 24) {
    return { text: format(copy.dueInDays, { days: Math.floor(hours / 24) }), severity: 'success' };
  }

  return { text: format(copy.dueInHours, { hours, minutes }), severity: 'success' };
}

// ─── Transition config — icons match TaskManagerList ─────────────────────────

const TRANSITION_CONFIG = {
  queued: [
    { name: 'assign', icon: PersonAddAlt1Icon, color: T.textPrimary },
    { name: 'claim', icon: PlayArrowIcon, color: T.textPrimary },
  ],
  assigned: [{ name: 'claim', icon: PlayArrowIcon, color: T.textPrimary }],
  claimed: [
    { name: 'start', icon: PlayCircleIcon, color: T.textPrimary },
    { name: 'reject', icon: CancelIcon, color: T.error },
  ],
  in_progress: [
    { name: 'complete', icon: CheckCircleIcon, color: T.success },
    { name: 'reject', icon: CancelIcon, color: T.error },
  ],
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function resolveAssigneeName(assignee) {
  if (!assignee) return '-';
  if (assignee.assignee_type === 'user') {
    return (
      assignee.user?.profile?.primary_email_address ||
      assignee.user?.profile?.display_name ||
      assignee.user?.identity ||
      assignee.user?.name ||
      assignee.user?.id ||
      '-'
    );
  }
  return assignee.group?.name || assignee.group?.id || '-';
}

function chipTint(color, fallback) {
  const c = color || fallback;
  return {
    backgroundColor: `${c}18`,
    color: c,
    border: `1px solid ${c}40`,
  };
}

function slaSeverityStyle(severity) {
  if (severity === 'error') return chipTint(T.error, T.error);
  if (severity === 'warning') return chipTint(T.warning, T.warning);
  return chipTint(T.success, T.success);
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function TaskDetailHeader({ task, onTransition, onToggleEdit }) {
  const { labels, intlLocale, format } = useSommaticLabels('tasks');
  const copy = labels.detail.header;
  const [menuAnchor, setMenuAnchor] = useState(null);

  const statusName = task?.status?.name || 'queued';
  const statusTitle = copy.statuses[task?.status?.name] || task?.status?.title;
  const slaInfo = useMemo(() => formatSlaCountdown(task?.sla?.due_at, copy, format), [task?.sla?.due_at, copy, format]);
  // HITL tasks must be resolved via the embedded Approval Gate, not via the
  // generic transitions menu — hide complete/reject for them.
  const hasHitl = !!task?.payload?.hitl;
  const rawTransitions = TRANSITION_CONFIG[statusName] || [];
  const transitions = hasHitl
    ? rawTransitions.filter((t) => t.name !== 'complete' && t.name !== 'reject')
    : rawTransitions;
  const assigneeName = resolveAssigneeName(task?.assignee);

  const fullDueDate = task?.sla?.due_at
    ? new Date(Number(task.sla.due_at)).toLocaleString(intlLocale, {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  // Created — local time, from the entity timestamp (Unix ms string).
  const createdDate = task?.created?.timestamp
    ? new Date(Number(task.created.timestamp)).toLocaleString(intlLocale, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  // Project — prefer a resolved snapshot name, fall back to the raw id.
  const projectLabel = task?.context?.project?.name || task?.project_id || null;

  function handleMenuOpen(event) {
    setMenuAnchor(event.currentTarget);
  }

  function handleMenuClose() {
    setMenuAnchor(null);
  }

  function handleTransitionClick(transitionName) {
    handleMenuClose();
    onTransition?.(transitionName);
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      {/* ── Title row with 3-dot actions menu ── */}
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            color: T.textPrimary,
            lineHeight: 1.3,
            fontSize: '1.3rem',
            flex: 1,
            pr: 1,
          }}
        >
          {task?.title || copy.untitledTask}
        </Typography>

        {transitions.length > 0 && (
          <>
            <Tooltip title={copy.actions}>
              <IconButton
                size="small"
                onClick={handleMenuOpen}
                sx={{ color: T.textSecondary, flexShrink: 0 }}
              >
                <MoreVertIcon sx={{ fontSize: 20 }} />
              </IconButton>
            </Tooltip>

            <Menu
              anchorEl={menuAnchor}
              open={Boolean(menuAnchor)}
              onClose={handleMenuClose}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              PaperProps={{
                elevation: 3,
                sx: {
                  borderRadius: '10px',
                  minWidth: 160,
                  mt: 0.5,
                  border: `1px solid ${T.border}`,
                },
              }}
            >
              {transitions.map((transition) => {
                const IconComp = transition.icon;
                return (
                  <MenuItem
                    key={transition.name}
                    onClick={() => handleTransitionClick(transition.name)}
                    sx={{
                      fontSize: '0.85rem',
                      py: 1,
                      px: 1.5,
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 32 }}>
                      <IconComp sx={{ fontSize: 18, color: transition.color }} />
                    </ListItemIcon>
                    <ListItemText
                      primary={copy.transitions[transition.name]}
                      primaryTypographyProps={{ fontSize: '0.85rem', fontWeight: 500, color: transition.color }}
                    />
                  </MenuItem>
                );
              })}
            </Menu>
          </>
        )}
      </Box>

      {/* ── Field rows ── */}

      {/* Status */}
      <FieldRow label={copy.status} icon={<InfoOutlinedIcon sx={{ fontSize: 14, color: T.brandPrimary }} />}>
        {task?.status?.title ? (
          <Chip
            label={statusTitle}
            size="small"
            sx={{
              ...chipTint(task.status.color, T.success),
              fontWeight: 600,
              fontSize: '0.75rem',
              height: 24,
            }}
          />
        ) : (
          <span style={{ color: T.textTertiary, fontSize: '0.82rem' }}>—</span>
        )}
      </FieldRow>

      {/* Assignee */}
      <FieldRow
        label={copy.assignee}
        icon={
          task?.assignee?.assignee_type === 'user' ? (
            <PersonIcon sx={{ fontSize: 14, color: T.brandPrimary }} />
          ) : (
            <GroupIcon sx={{ fontSize: 14, color: T.brandPrimary }} />
          )
        }
      >
        <Chip
          icon={
            task?.assignee?.assignee_type === 'user' ? (
              <PersonIcon sx={{ fontSize: 13 }} />
            ) : (
              <GroupIcon sx={{ fontSize: 13 }} />
            )
          }
          label={assigneeName}
          size="small"
          variant="outlined"
          sx={{ borderColor: T.border, color: T.textPrimary, fontSize: '0.78rem', height: 26 }}
        />
      </FieldRow>

      {/* Project */}
      <FieldRow label={copy.project} icon={<FolderOutlinedIcon sx={{ fontSize: 14, color: T.brandPrimary }} />}>
        {projectLabel ? (
          <Chip
            label={projectLabel}
            size="small"
            variant="outlined"
            sx={{ borderColor: T.border, color: T.textPrimary, fontSize: '0.78rem', height: 26 }}
          />
        ) : (
          <span style={{ color: T.textTertiary, fontSize: '0.82rem' }}>—</span>
        )}
      </FieldRow>

      {/* Due Date — chip only with tooltip for full date */}
      <FieldRow label={copy.dueDate} icon={<CalendarTodayIcon sx={{ fontSize: 14, color: T.brandPrimary }} />}>
        {slaInfo ? (
          <Tooltip title={fullDueDate || copy.noDueDate} placement="top" arrow>
            <Chip
              size="small"
              icon={(() => {
                const iconColor =
                  slaInfo.severity === 'error' ? T.error : slaInfo.severity === 'warning' ? T.warning : T.success;
                return slaInfo.severity === 'error' ? (
                  <WarningAmberIcon sx={{ fontSize: 14, color: `${iconColor} !important` }} />
                ) : (
                  <AccessTimeIcon sx={{ fontSize: 14, color: `${iconColor} !important` }} />
                );
              })()}
              label={slaInfo.text}
              sx={{
                ...slaSeverityStyle(slaInfo.severity),
                fontWeight: 500,
                fontSize: '0.75rem',
                height: 24,
                cursor: 'default',
              }}
            />
          </Tooltip>
        ) : (
          <span style={{ color: T.textTertiary, fontSize: '0.82rem' }}>{copy.noDueDate}</span>
        )}
      </FieldRow>

      {/* Created — local time */}
      <FieldRow label={copy.created} icon={<EventOutlinedIcon sx={{ fontSize: 14, color: T.brandPrimary }} />}>
        {createdDate ? (
          <span style={{ color: T.textPrimary, fontSize: '0.82rem' }}>{createdDate}</span>
        ) : (
          <span style={{ color: T.textTertiary, fontSize: '0.82rem' }}>—</span>
        )}
      </FieldRow>

      {/* Tags (Type + Priority) */}
      <FieldRow label={copy.tags} icon={<LabelIcon sx={{ fontSize: 14, color: T.brandPrimary }} />}>
        <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
          {task?.type?.title && (
            <Chip
              label={task.type.title}
              size="small"
              sx={{ ...chipTint(task.type.color, T.brandPrimary), fontWeight: 500, fontSize: '0.75rem', height: 24 }}
            />
          )}
          {task?.priority?.title && (
            <Chip
              label={task.priority.title}
              size="small"
              sx={{ ...chipTint(task.priority.color, T.purple), fontWeight: 500, fontSize: '0.75rem', height: 24 }}
            />
          )}
          {!task?.type?.title && !task?.priority?.title && (
            <span style={{ color: T.textTertiary, fontSize: '0.82rem' }}>—</span>
          )}
        </Box>
      </FieldRow>
    </Box>
  );
}

// ─── Field row helper ─────────────────────────────────────────────────────────

function FieldRow({ label, icon, children }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 0.6 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.75,
          fontSize: '0.82rem',
          color: T.textSecondary,
          minWidth: 96,
          flexShrink: 0,
        }}
      >
        {icon}
        {label}
      </Box>
      <Box sx={{ fontSize: '0.85rem', color: T.textPrimary }}>{children}</Box>
    </Box>
  );
}
