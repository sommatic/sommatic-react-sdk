import React, { useCallback, useEffect, useRef } from 'react';
import {
  CheckCircleOutline as SuccessIcon,
  WarningAmberOutlined as WarningIcon,
  ErrorOutline as ErrorIcon,
  InfoOutlined as InfoIcon,
  Person as PersonIcon,
  AccessTime as AccessTimeIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { openToast } from '@link-loom/react-sdk';
import { useNotificationPreferences } from '../../hooks/useNotificationPreferences.js';
import { useSommaticLabels } from '../../i18n/SommaticLocale.context.jsx';

// Batching: cap how many toasts can pop in a short window so a burst of task
// events can't stack up and bury the UI (the Notification Center still records
// every one — this only limits the interruptive toasts).
const TOAST_WINDOW_MS = 8000;
const TOAST_MAX_PER_WINDOW = 3;

// ─── Severity icon config ─────────────────────────────────────────────────────

const SEVERITY_ICON_CONFIG = {
  info:    { Icon: InfoIcon,    color: '#3B82F6' },
  warning: { Icon: WarningIcon, color: '#F59E0B' },
  error:   { Icon: ErrorIcon,   color: '#EF4444' },
  success: { Icon: SuccessIcon, color: '#22C55E' },
};

// ─── Kind config ──────────────────────────────────────────────────────────────

const KIND_CONFIG = {
  assigned: {
    severity: 'info',
    defaultActions: [{ id: 'open' }, { id: 'claim' }],
    duration: 6000,
  },
  dueSoon: {
    severity: 'warning',
    defaultActions: [{ id: 'open' }, { id: 'snooze', payload: { minutes: 10 } }],
    duration: 10000,
  },
  overdue: {
    severity: 'error',
    defaultActions: [{ id: 'open' }],
    duration: null,
  },
  completed: {
    severity: 'success',
    defaultActions: [{ id: 'view' }],
    duration: 4000,
  },
};

const DEFAULT_CONFIG = {
  severity: 'info',
  defaultActions: [{ id: 'open' }],
  duration: 6000,
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatSlaCountdown(dueAt, copy, format) {
  if (!dueAt) return null;
  const diff = Number(dueAt) - Date.now();
  const abs = Math.abs(diff);
  const hours = Math.floor(abs / 3600000);
  const minutes = Math.floor((abs % 3600000) / 60000);
  if (diff < 0) {
    return hours > 24
      ? format(copy.overdueDays, { days: Math.floor(hours / 24) })
      : format(copy.overdueHours, { hours, minutes });
  }
  if (hours >= 24) return format(copy.dueInDays, { days: Math.floor(hours / 24) });
  if (hours === 0) return format(copy.dueInMinutes, { minutes });
  return format(copy.dueInHours, { hours, minutes });
}

// Known action ids render the localized label; custom actions keep the title they were emitted with.
function resolveActionLabel(action, copy, format) {
  const template = copy.actions[action.id];
  if (!template) return action.title;
  return format(template, { minutes: action.payload?.minutes ?? 10 });
}

function resolveAssigneeName(assignee) {
  if (!assignee) return null;
  if (assignee.assignee_type === 'user') {
    return (
      assignee.user?.profile?.primary_email_address ||
      assignee.user?.profile?.display_name ||
      assignee.user?.identity ||
      assignee.user?.name ||
      null
    );
  }
  return assignee.group?.name || null;
}

function isSnoozed(taskId) {
  const val = localStorage.getItem(`sommatic-task-snooze-${taskId}`);
  if (!val) return false;
  if (Date.now() < Number(val)) return true;
  localStorage.removeItem(`sommatic-task-snooze-${taskId}`);
  return false;
}

function snoozeTask(taskId, minutes) {
  localStorage.setItem(`sommatic-task-snooze-${taskId}`, String(Date.now() + minutes * 60000));
}

// ─── Severity gradient colors (used for card background, not priority) ────────

const SEVERITY_GRADIENT_COLOR = {
  info:    '#3B82F6',
  warning: '#F59E0B',
  error:   '#EF4444',
  success: '#22C55E',
};

// ─── Custom Task Toast Card ───────────────────────────────────────────────────

function TaskToastCard({ title, task, severity, actions, onDismiss, onNavigateRef, copy, format }) {
  const priorityColor = task.priority?.color || '#6B7280';
  const { Icon: SeverityIcon, color: iconColor } = SEVERITY_ICON_CONFIG[severity] || SEVERITY_ICON_CONFIG.info;

  // Gradient uses SEVERITY color (not priority), so overdue is always red regardless of priority
  const gradientColor = SEVERITY_GRADIENT_COLOR[severity] || SEVERITY_GRADIENT_COLOR.info;

  const dueText = formatSlaCountdown(task.sla?.due_at || task.due_at, copy, format);
  const assigneeName = resolveAssigneeName(task.assignee);
  const descriptionText = task.details || task.payload?.summary || task.description || '';

  // Layered diagonal gradient for visual dynamism — uses severity color
  const cardBg = [
    `linear-gradient(160deg, ${gradientColor}18 0%, transparent 50%)`,
    `linear-gradient(220deg, ${gradientColor}10 0%, transparent 35%)`,
    'var(--sommatic-bg-surface, #ffffff)',
  ].join(', ');

  function handleAction(action) {
    if (action.id === 'snooze') {
      snoozeTask(task.id, action.payload?.minutes ?? 10);
    }

    window.dispatchEvent(
      new CustomEvent('sommatic::task-notification-action', {
        detail: {
          task_id: task.id,
          action_id: action.id,
          action_payload: action.payload,
          meta: { timestamp: String(Date.now()) },
        },
      })
    );

    if (action.id === 'open' || action.id === 'view' || action.id === 'claim') {
      window.dispatchEvent(new CustomEvent('sommatic::open-task', { detail: { task } }));
    }

    onDismiss();
  }

  return (
    // Outer wrapper — gives space above for the priority tag that protrudes upward
    <div
      style={{
        position: 'relative',
        width: 300,
        pointerEvents: 'auto',
        animation: 'll-toast-slide-in 0.28s ease forwards',
        marginTop: task.priority?.title ? 22 : 0,
      }}
    >
      {/* ── Priority tag — sits behind the card (zIndex: 0) ── */}
      {task.priority?.title && (
        <mark
          style={{
            position: 'absolute',
            top: -20,
            left: 0,
            height: 30,
            zIndex: 0,
            backgroundColor: priorityColor,
            color: '#fff',
            fontSize: '0.52rem',
            fontWeight: 700,
            padding: '4px 10px 0',
            borderRadius: '6px 6px 0 0',
            textTransform: 'uppercase',
            letterSpacing: '0.07em',
            boxShadow: `0 -2px 6px ${priorityColor}30`,
            whiteSpace: 'nowrap',
            display: 'block',
          }}
        >
          {task.priority.title}
        </mark>
      )}

      {/* ── Card — sits on top of the priority tag ── */}
      <article
        role="alert"
        style={{
          position: 'relative',
          zIndex: 1,
          background: cardBg,
          borderRadius: 12,
          boxShadow: '0 4px 16px rgba(0,0,0,0.10), 0 1px 4px rgba(0,0,0,0.06)',
          overflow: 'hidden',
          padding: '8px 10px',
        }}
      >
        {/* ── Header: task type chip · due date · dismiss ── */}
        <header style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 12 }}>
          {task.type?.title && (
            <span
              style={{
                fontSize: '0.58rem',
                fontWeight: 600,
                padding: '1px 6px',
                borderRadius: 20,
                backgroundColor: `${task.type.color || '#546e7a'}18`,
                color: task.type.color || '#546e7a',
                border: `1px solid ${task.type.color || '#546e7a'}40`,
                whiteSpace: 'nowrap',
              }}
            >
              {task.type.title}
            </span>
          )}

          <span style={{ flex: 1 }} />

          {dueText && (
            <time
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                fontSize: '0.58rem',
                color: 'var(--sommatic-text-tertiary, #9CA3AF)',
                whiteSpace: 'nowrap',
              }}
            >
              <AccessTimeIcon style={{ fontSize: 10 }} />
              {dueText}
            </time>
          )}

          <button
            type="button"
            onClick={onDismiss}
            style={{
              background: 'none',
              border: 'none',
              padding: 2,
              cursor: 'pointer',
              color: 'var(--sommatic-text-tertiary, #9CA3AF)',
              display: 'flex',
              alignItems: 'center',
              flexShrink: 0,
              lineHeight: 1,
            }}
            aria-label={copy.dismiss}
          >
            <CloseIcon style={{ fontSize: 12 }} />
          </button>
        </header>

        {/* ── Body: severity icon · kind label · title · description ── */}
        <section style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom:'12px' }}>
          <figure
            style={{
              margin: 0,
              width: 28,
              height: 28,
              borderRadius: 6,
              backgroundColor: 'var(--sommatic-bg-surface, #fff)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <SeverityIcon style={{ fontSize: 16, color: iconColor }} />
          </figure>

          <hgroup style={{ flex: 1, minWidth: 0, margin: 0 }}>
            <p
              style={{
                margin: 0,
                fontSize: '0.55rem',
                fontWeight: 400,
                color: iconColor,
                lineHeight: 1.3,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              {title}
            </p>

            <h3
              style={{
                margin: '2px 0 0',
                fontSize: '0.88rem',
                fontWeight: 700,
                color: 'var(--sommatic-text-primary, #0F172A)',
                lineHeight: 1.25,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
              title={task.title}
            >
              {task.title}
            </h3>

            {descriptionText && (
              <p
                style={{
                  margin: '2px 0 0',
                  fontSize: '0.68rem',
                  fontWeight: 400,
                  color: 'var(--sommatic-text-tertiary, #9CA3AF)',
                  lineHeight: 1.35,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
                title={descriptionText}
              >
                {descriptionText}
              </p>
            )}
          </hgroup>
        </section>

        {/* ── Footer: assignee · action buttons ── */}
        <footer
          style={{
            borderTop: '1px dashed var(--sommatic-border, #E5E7EB)',
            marginTop: 7,
            paddingTop: 6,
            display: 'flex',
            alignItems: 'center',
            gap: 5,
          }}
        >
          <address
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 3,
              flex: 1,
              minWidth: 0,
              fontStyle: 'normal',
            }}
          >
            {assigneeName && (
              <>
                <PersonIcon style={{ fontSize: 11, color: 'var(--sommatic-text-tertiary, #9CA3AF)', flexShrink: 0 }} />
                <span
                  style={{
                    fontSize: '0.62rem',
                    color: 'var(--sommatic-text-tertiary, #9CA3AF)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                  title={assigneeName}
                >
                  {assigneeName}
                </span>
              </>
            )}
          </address>

          <menu style={{ display: 'flex', gap: 5, flexShrink: 0, marginLeft: 'auto', padding: 0, margin: 0 }}>
            {actions.slice(0, 2).map((action) => (
              <li key={action.id} style={{ listStyle: 'none' }}>
                <button
                  type="button"
                  onClick={() => handleAction(action)}
                  style={{
                    fontSize: '0.65rem',
                    fontWeight: 600,
                    padding: '3px 10px',
                    borderRadius: 20,
                    border: `1px solid ${gradientColor}60`,
                    background: `${gradientColor}12`,
                    color: gradientColor,
                    cursor: 'pointer',
                    transition: 'background 0.15s',
                    whiteSpace: 'nowrap',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = `${gradientColor}28`; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = `${gradientColor}12`; }}
                >
                  {resolveActionLabel(action, copy, format)}
                </button>
              </li>
            ))}
          </menu>
        </footer>
      </article>
    </div>
  );
}

// ─── Main Component (pure event bridge) ──────────────────────────────────────

/**
 * TaskNotificationToast
 *
 * Event bridge: listens for `sommatic::task-notification`, maps it to `openToast()`
 * with a custom task card renderer. Handles snooze + navigation directly in the card.
 *
 * @param {Function} onNavigate - ({ taskId, actionId }) => void
 */
function TaskNotificationToast({ onNavigate }) {
  const onNavigateRef = useRef(onNavigate);
  useEffect(() => { onNavigateRef.current = onNavigate; }, [onNavigate]);

  const { shouldToast } = useNotificationPreferences();
  const { labels, format } = useSommaticLabels('taskNotification');
  const copy = labels.toast;

  // Rolling window of recent toast timestamps for rate-limiting.
  const recentToastsRef = useRef([]);

  const isRateLimited = useCallback(() => {
    const now = Date.now();
    const recent = recentToastsRef.current.filter((t) => now - t < TOAST_WINDOW_MS);
    recentToastsRef.current = recent;
    if (recent.length >= TOAST_MAX_PER_WINDOW) return true;
    recent.push(now);
    return false;
  }, []);

  const handleNotification = useCallback((event) => {
    const { kind, task, message, actions } = event.detail || {};

    if (!kind || !task?.id || !task?.title) return;
    if (kind === 'dueSoon' && isSnoozed(task.id)) return;

    // Client-side gate: pause / quiet-hours / priority / muted types.
    // Blocked notifications still reach the Notification Center (separate
    // listener) — they just don't interrupt with a toast.
    if (!shouldToast(task)) return;

    // Rate-limit bursts so toasts can't stack over the Command Center.
    if (isRateLimited()) return;

    const kindKey = KIND_CONFIG[kind] ? kind : 'default';
    const config = KIND_CONFIG[kind] || DEFAULT_CONFIG;

    let severity = config.severity;
    if (kind === 'assigned' && task.priority?.name === 'critical') {
      severity = 'warning';
    }

    const title = message?.title || copy.kinds[kindKey];
    const resolvedActions = actions?.length > 0 ? actions : config.defaultActions;

    openToast({
      severity,
      title,
      subtitle: task.title,
      duration: config.duration,
      renderCard: (dismiss) => (
        <TaskToastCard
          title={title}
          task={task}
          severity={severity}
          actions={resolvedActions}
          onDismiss={dismiss}
          onNavigateRef={onNavigateRef}
          copy={copy}
          format={format}
        />
      ),
    });
  }, [shouldToast, isRateLimited, copy, format]);

  useEffect(() => {
    window.addEventListener('sommatic::task-notification', handleNotification);
    return () => window.removeEventListener('sommatic::task-notification', handleNotification);
  }, [handleNotification]);

  useEffect(() => {
    const handleViewAll = () => {
      onNavigateRef.current?.({ taskId: null, actionId: 'view-all' });
    };
    window.addEventListener('linkloom::toast-view-all', handleViewAll);
    return () => window.removeEventListener('linkloom::toast-view-all', handleViewAll);
  }, []);

  return null;
}

export default TaskNotificationToast;
