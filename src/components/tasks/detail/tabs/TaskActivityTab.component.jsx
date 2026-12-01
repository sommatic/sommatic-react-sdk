import React, { useMemo } from 'react';
import { Box, Typography, Chip } from '@mui/material';
import { FiberManualRecord as FiberManualRecordIcon } from '@mui/icons-material';
import { useSommaticLabels } from '../../../../i18n/SommaticLocale.context.jsx';

function buildActivityTimeline(task, copy, format) {
  if (!task) {
    return [];
  }

  const events = [];

  if (task.created?.timestamp) {
    events.push({
      label: copy.created,
      timestamp: Number(task.created.timestamp),
      actor: task.created.user?.name || copy.system,
      color: '#757575',
    });
  }

  if (task.assignee?.user?.name || task.assignee?.group?.name) {
    const assigneeName =
      task.assignee.assignee_type === 'user'
        ? task.assignee.user?.name
        : task.assignee.group?.name;
    events.push({
      label: format(copy.assignedTo, { name: assigneeName }),
      timestamp: task.created?.timestamp ? Number(task.created.timestamp) + 1 : null,
      actor: copy.system,
      color: '#0288d1',
    });
  }

  if (task.ownership?.claimed_at) {
    events.push({
      label: copy.claimed,
      timestamp: Number(task.ownership.claimed_at),
      actor: task.ownership.claimed_by?.name || copy.unknown,
      color: '#5e35b1',
    });
  }

  if (task.status?.name === 'in_progress' && task.modified?.timestamp) {
    events.push({
      label: copy.workStarted,
      timestamp: Number(task.modified.timestamp),
      actor: task.ownership?.claimed_by?.name || copy.unknown,
      color: '#1976d2',
    });
  }

  if (task.status?.name === 'completed' && task.modified?.timestamp) {
    events.push({
      label: copy.completed,
      timestamp: Number(task.modified.timestamp),
      actor: task.modified.user?.name || task.ownership?.claimed_by?.name || copy.unknown,
      color: '#2e7d32',
    });
  }

  if (task.status?.name === 'rejected' && task.modified?.timestamp) {
    events.push({
      label: copy.rejected,
      timestamp: Number(task.modified.timestamp),
      actor: task.modified.user?.name || task.ownership?.claimed_by?.name || copy.unknown,
      color: '#d32f2f',
    });
  }

  if (task.status?.name === 'expired') {
    events.push({
      label: copy.expired,
      timestamp: task.sla?.due_at ? Number(task.sla.due_at) : null,
      actor: copy.system,
      color: '#757575',
    });
  }

  if (task.status?.name === 'invalidated' && task.modified?.timestamp) {
    events.push({
      label: copy.invalidated,
      timestamp: Number(task.modified.timestamp),
      actor: task.modified.user?.name || copy.system,
      color: '#546e7a',
    });
  }

  return events.sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
}

export default function TaskActivityTab({ task }) {
  const { labels, intlLocale, format } = useSommaticLabels('tasks');
  const copy = labels.detail.activity;
  const timeline = useMemo(() => buildActivityTimeline(task, copy, format), [task, copy, format]);

  if (timeline.length === 0) {
    return (
      <Box sx={{ py: 2, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          {copy.empty}
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ py: 1 }}>
      {timeline.map((event, idx) => (
        <Box
          key={idx}
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 1,
            position: 'relative',
            pb: 2,
            '&:not(:last-child)::before': {
              content: '""',
              position: 'absolute',
              left: 7,
              top: 16,
              bottom: 0,
              width: 2,
              backgroundColor: 'var(--sommatic-border, #e0e0e0)',
            },
          }}
        >
          <FiberManualRecordIcon
            sx={{ fontSize: 14, color: event.color, mt: 0.25, flexShrink: 0 }}
          />
          <Box sx={{ flex: 1 }}>
            <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.8rem' }}>
              {event.label}
            </Typography>
            <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
              <Typography variant="caption" color="text.secondary">
                {event.actor}
              </Typography>
              {event.timestamp && (
                <Typography variant="caption" color="text.secondary">
                  · {new Date(event.timestamp).toLocaleString(intlLocale)}
                </Typography>
              )}
            </Box>
          </Box>
        </Box>
      ))}
    </Box>
  );
}
