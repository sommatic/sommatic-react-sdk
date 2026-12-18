import React, { useState } from 'react';
import styled from 'styled-components';
import { CircularProgress, IconButton, Popover, Tooltip } from '@mui/material';

import { useSommaticLabels } from '../../../i18n/SommaticLocale.context.jsx';

const BRAND = 'var(--sommatic-brand, #3a2e4f)';
const DONUT_SIZE = 15;
const DONUT_THICKNESS = 6;

// One brand ramp, strongest for the fixed instructions and lightest for the
// user's own message, so the bar reads as layers of the same request.
const CATEGORY_TINTS = {
  system_instructions: 100,
  tools: 78,
  page_context: 60,
  conversation_history: 44,
  attachments: 30,
  message: 18,
};

const CATEGORY_LABEL_KEYS = {
  system_instructions: 'contextSystemInstructions',
  tools: 'contextTools',
  page_context: 'contextPageContext',
  conversation_history: 'contextConversationHistory',
  attachments: 'contextAttachments',
  message: 'contextMessage',
};

const CATEGORY_COUNT_KEYS = {
  tools: 'contextCommandsCount',
  conversation_history: 'contextMessagesCount',
  attachments: 'contextFilesCount',
};

const tintOf = (key) => `color-mix(in srgb, ${BRAND} ${CATEGORY_TINTS[key] ?? 40}%, transparent)`;

const DonutButton = styled(IconButton)`
  padding: 4px !important;
`;

const DonutFrame = styled.span`
  position: relative;
  display: inline-flex;
  width: ${DONUT_SIZE}px;
  height: ${DONUT_SIZE}px;

  & .MuiCircularProgress-root {
    position: absolute;
    inset: 0;
  }

  & .donut-track {
    color: var(--sommatic-border-strong, rgba(0, 0, 0, 0.14));
  }

  & .donut-fill {
    color: ${BRAND};
  }

  & .donut-fill .MuiCircularProgress-circle {
    transition: stroke-dashoffset 240ms ease;
  }
`;

const DetailPopover = styled(Popover)`
  z-index: 1500 !important;

  & .MuiPaper-root {
    width: 248px;
    border-radius: 10px;
    border: 1px solid var(--sommatic-border, rgba(0, 0, 0, 0.07));
    box-shadow:
      0 10px 30px rgba(17, 17, 26, 0.08),
      0 3px 10px rgba(17, 17, 26, 0.05);
    padding: 10px 12px 9px;
    margin-top: -6px;
  }
`;

const DetailTitle = styled.h6`
  margin: 0;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--sommatic-text-primary, #1f2937);
`;

const DetailSubtitle = styled.p`
  margin: 1px 0 6px;
  font-size: 0.66rem;
  color: var(--sommatic-text-secondary, rgba(0, 0, 0, 0.5));
`;

const DetailSummary = styled.p`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin: 0 0 5px;
  font-size: 0.7rem;
  color: var(--sommatic-text-primary, #1f2937);

  & strong {
    font-size: 0.78rem;
    font-weight: 600;
  }
`;

const UsageBar = styled.div`
  display: flex;
  height: 5px;
  border-radius: 3px;
  overflow: hidden;
  background: var(--sommatic-bg-muted, #f3f4f6);
  margin-bottom: 7px;
`;

const UsageSegment = styled.span`
  display: block;
  height: 100%;
  width: ${({ $width }) => $width}%;
  background: ${({ $tint }) => $tint};
`;

const CategoryList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
`;

const CategoryRow = styled.li`
  display: grid;
  grid-template-columns: 8px 1fr auto auto;
  align-items: center;
  column-gap: 6px;
  padding: 1px 0;
  font-size: 0.68rem;
  line-height: 1.35;
  color: var(--sommatic-text-primary, #1f2937);
`;

const CategorySwatch = styled.span`
  width: 8px;
  height: 8px;
  border-radius: 2px;
  background: ${({ $tint }) => $tint};
  border: ${({ $outlined }) => ($outlined ? '1px solid var(--sommatic-border-strong, rgba(0, 0, 0, 0.14))' : 'none')};
`;

const CategoryName = styled.span`
  min-width: 0;

  & small {
    display: block;
    font-size: 0.6rem;
    color: var(--sommatic-text-tertiary, #9ca3af);
  }
`;

const CategoryTokens = styled.span`
  font-variant-numeric: tabular-nums;
  text-align: right;
`;

const CategoryPercent = styled.span`
  width: 34px;
  font-variant-numeric: tabular-nums;
  text-align: right;
  color: var(--sommatic-text-secondary, rgba(0, 0, 0, 0.5));
`;

const DetailNote = styled.p`
  margin: 6px 0 0;
  font-size: 0.6rem;
  line-height: 1.35;
  color: var(--sommatic-text-tertiary, #9ca3af);
`;

function ContextUsageComponent({ usage, modelName }) {
  // -----------------------------------------------------
  // 1. Hooks
  // -----------------------------------------------------
  const { labels, format, intlLocale } = useSommaticLabels('chat');
  const copy = labels.cognitiveEntry;

  // -----------------------------------------------------
  // 3. UI States
  // -----------------------------------------------------
  const [anchorDetail, setAnchorDetail] = useState(null);

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const contextWindow = usage?.contextWindow || 0;
  const usedTokens = usage?.usedTokens || 0;
  const isUnavailable = !contextWindow;
  const usedPercent = isUnavailable ? 0 : Math.min((usedTokens / contextWindow) * 100, 100);
  const numberFormat = new Intl.NumberFormat(intlLocale);
  const percentFormat = new Intl.NumberFormat(intlLocale, { maximumFractionDigits: usedPercent < 10 ? 1 : 0 });

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const percentOf = (tokens) => {
    if (!contextWindow) {
      return '';
    }
    const percent = (tokens / contextWindow) * 100;
    const digits = percent > 0 && percent < 10 ? 1 : 0;
    return `${new Intl.NumberFormat(intlLocale, { maximumFractionDigits: digits }).format(percent)}%`;
  };

  const tooltipText = () => {
    if (isUnavailable) {
      return copy.contextUnavailable;
    }
    if (!usage?.ready) {
      return copy.contextLoading;
    }
    return format(copy.contextUsedTooltip, { percent: percentFormat.format(usedPercent) });
  };

  const handleOpen = (event) => {
    setAnchorDetail(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorDetail(null);
  };

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  const categories = (usage?.categories || []).filter((category) => category.tokens > 0 || category.key === 'message');
  const freeTokens = Math.max(contextWindow - usedTokens, 0);

  return (
    <>
      <Tooltip title={tooltipText()} placement="top">
        <span>
          <DonutButton
            size="small"
            aria-label={copy.contextUsage}
            onClick={handleOpen}
            disabled={isUnavailable || !usage?.ready}
          >
            <DonutFrame>
              <CircularProgress
                className="donut-track"
                variant="determinate"
                value={100}
                size={DONUT_SIZE}
                thickness={DONUT_THICKNESS}
              />
              <CircularProgress
                className="donut-fill"
                variant="determinate"
                value={usedPercent}
                size={DONUT_SIZE}
                thickness={DONUT_THICKNESS}
              />
            </DonutFrame>
          </DonutButton>
        </span>
      </Tooltip>

      <DetailPopover
        open={Boolean(anchorDetail)}
        anchorEl={anchorDetail}
        onClose={handleClose}
        disableScrollLock={true}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <DetailTitle>{copy.contextTitle}</DetailTitle>
        <DetailSubtitle>{format(copy.contextModel, { name: modelName || copy.providerFallback })}</DetailSubtitle>

        <DetailSummary>
          <span>
            {format(copy.contextSummary, {
              used: numberFormat.format(usedTokens),
              total: numberFormat.format(contextWindow),
            })}
          </span>
          <strong>{`${percentFormat.format(usedPercent)}%`}</strong>
        </DetailSummary>

        <UsageBar aria-hidden="true">
          {categories.map((category) => (
            <UsageSegment
              key={category.key}
              $tint={tintOf(category.key)}
              $width={Math.min((category.tokens / contextWindow) * 100, 100)}
            />
          ))}
        </UsageBar>

        <CategoryList>
          {categories.map((category) => {
            const countKey = CATEGORY_COUNT_KEYS[category.key];
            const hasCount = countKey && Number.isFinite(category.count);
            return (
              <CategoryRow key={category.key}>
                <CategorySwatch $tint={tintOf(category.key)} />
                <CategoryName>
                  {copy[CATEGORY_LABEL_KEYS[category.key]] || category.key}
                  {hasCount && <small>{format(copy[countKey], { count: numberFormat.format(category.count) })}</small>}
                </CategoryName>
                <CategoryTokens>{numberFormat.format(category.tokens)}</CategoryTokens>
                <CategoryPercent>{percentOf(category.tokens)}</CategoryPercent>
              </CategoryRow>
            );
          })}
          <CategoryRow>
            <CategorySwatch $tint="var(--sommatic-bg-muted, #f3f4f6)" $outlined />
            <CategoryName>{copy.contextFreeSpace}</CategoryName>
            <CategoryTokens>{numberFormat.format(freeTokens)}</CategoryTokens>
            <CategoryPercent>{percentOf(freeTokens)}</CategoryPercent>
          </CategoryRow>
        </CategoryList>

        <DetailNote>
          {usage?.lastTurnUsage?.input_tokens
            ? `${format(copy.contextLastTurn, { tokens: numberFormat.format(usage.lastTurnUsage.input_tokens) })} `
            : ''}
          {copy.contextEstimateNote}
        </DetailNote>
      </DetailPopover>
    </>
  );
}

export default ContextUsageComponent;
