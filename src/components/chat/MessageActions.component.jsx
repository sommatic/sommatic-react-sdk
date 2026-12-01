import React, { useState } from 'react';
import { IconButton, Tooltip } from '@mui/material';
import { ContentCopyRounded as ContentCopyRoundedIcon } from '@mui/icons-material';
import { CheckRounded as CheckRoundedIcon } from '@mui/icons-material';
import styled from 'styled-components';
import { useSommaticLabels } from '../../i18n/SommaticLocale.context.jsx';

const Row = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-top: 2px;
  padding: 0 2px;
`;

const TimeText = styled.span`
  font-size: 0.68rem;
  color: var(--sommatic-text-tertiary, rgba(0, 0, 0, 0.42));
  white-space: nowrap;
`;

const copyButtonSx = {
  p: '3px',
  color: 'var(--sommatic-text-tertiary, rgba(0, 0, 0, 0.34))',
  transition: 'color 0.15s, background-color 0.15s',
  '&:hover': {
    color: 'var(--sommatic-text-secondary, rgba(0, 0, 0, 0.62))',
    backgroundColor: 'var(--sommatic-bg-hover, rgba(0, 0, 0, 0.05))',
  },
};

function formatRelativeTime(raw, copy, format, intlLocale) {
  if (raw == null || raw === '') {
    return null;
  }

  let ms;
  if (typeof raw === 'number') {
    ms = raw;
  } else if (/^\d+$/.test(String(raw))) {
    ms = Number(raw);
  } else {
    ms = new Date(raw).getTime();
  }

  if (!ms || Number.isNaN(ms)) {
    return null;
  }

  const diffSeconds = Math.floor((Date.now() - ms) / 1000);

  if (diffSeconds < 45) {
    return copy.justNow;
  }

  const minutes = Math.floor(diffSeconds / 60);
  if (minutes < 60) {
    return minutes === 1 ? copy.oneMinuteAgo : format(copy.minutesAgo, { count: minutes });
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return hours === 1 ? copy.oneHourAgo : format(copy.hoursAgo, { count: hours });
  }

  const days = Math.floor(hours / 24);
  if (days < 7) {
    return days === 1 ? copy.oneDayAgo : format(copy.daysAgo, { count: days });
  }

  return new Date(ms).toLocaleDateString(intlLocale);
}

function MessageActions({ getText, createdAt, align = 'left' }) {
  const { labels, format, intlLocale } = useSommaticLabels('chat');
  const copy = labels.messageActions;

  const [copied, setCopied] = useState(false);

  const time = formatRelativeTime(createdAt, copy, format, intlLocale);

  const handleCopy = async () => {
    const text = typeof getText === 'function' ? getText() : getText;

    if (!text) {
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      return;
    }

    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const copyButton = (
    <Tooltip title={copied ? copy.copied : copy.copyMessage} arrow>
      <IconButton size="small" aria-label={copy.copyMessageAria} onClick={handleCopy} sx={copyButtonSx}>
        {copied ? (
          <CheckRoundedIcon sx={{ fontSize: 14, color: 'success.main' }} />
        ) : (
          <ContentCopyRoundedIcon sx={{ fontSize: 14 }} />
        )}
      </IconButton>
    </Tooltip>
  );

  return (
    <Row>
      {align === 'right' && time && <TimeText>{time}</TimeText>}
      {copyButton}
      {align === 'left' && time && <TimeText>{time}</TimeText>}
    </Row>
  );
}

export default MessageActions;
