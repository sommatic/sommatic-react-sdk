import React, { useState, useEffect, useRef } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { KeyboardArrowDown, KeyboardArrowUp, Checklist } from '@mui/icons-material';
import { useSommaticLabels } from '../../i18n/SommaticLocale.context.jsx';

const COLORS = {
  brandPrimary: '#3A2E4F',
  brandPrimaryDark: '#2D243E',
  success: '#30BBB7',
  error: '#FB7185',
  warning: '#F59E0B',
  purple: '#8B5CF6',
  textSecondary: 'var(--sommatic-text-secondary, #6B7280)',
  textMuted: 'var(--sommatic-text-tertiary, #9CA3AF)',
  textPrimary: 'var(--sommatic-text-primary, #1F2937)',
  surface: 'var(--sommatic-bg-muted, #F9FAFB)',
  border: 'var(--sommatic-border, #E5E7EB)',
};

// Hex (not a CSS variable) because InfoChip derives its border and tint by appending an alpha suffix.
const TAG_FALLBACK_COLOR = '#6B7280';

const STATUS_COLORS = {
  active: COLORS.purple,
  completed: COLORS.success,
  failed: COLORS.error,
  pending: COLORS.textSecondary,
};

const CLIENT_SIDE_PATTERNS = ['ui.', 'navigate', 'open', 'display', 'reply', 'clipboard', 'filter', 'set_fields'];
const HITL_PATTERNS = ['review', 'approve', 'task', 'hitl', 'confirm'];
const DESTRUCTIVE_PATTERNS = ['delete', 'remove', 'destroy', 'drop'];

const inferPlanStatus = (steps, isStreaming) => {
  if (!steps || steps.length === 0) {
    return isStreaming ? 'active' : 'pending';
  }
  if (isStreaming) return 'active';
  if (steps.some((step) => step.status === 'running')) return 'active';
  if (steps.some((step) => step.status === 'error')) return 'failed';
  if (steps.length > 0 && steps.every((step) => step.status === 'success')) return 'completed';
  return 'active';
};

const inferTags = (steps, copy) => {
  if (!steps || steps.length === 0) return [];

  const tags = [];
  const commandIds = steps.map((step) => (step.command_id || '').toLowerCase());
  const nonReplyCommands = commandIds.filter((id) => id !== 'reply');

  if (nonReplyCommands.length > 0) {
    const allClientSide = nonReplyCommands.every((id) => CLIENT_SIDE_PATTERNS.some((pattern) => id.includes(pattern)));
    if (allClientSide) {
      tags.push({ label: copy.tagClientSide, color: COLORS.success });
    }
  }

  const hasHitl = commandIds.some((id) => HITL_PATTERNS.some((pattern) => id.includes(pattern)));
  if (hasHitl) {
    tags.push({ label: copy.tagHumanReview, color: COLORS.warning });
  }

  const hasDestructive = commandIds.some((id) => DESTRUCTIVE_PATTERNS.some((pattern) => id.includes(pattern)));
  if (!hasDestructive && nonReplyCommands.length > 0) {
    tags.push({ label: copy.tagSafeAction, color: COLORS.success });
  }

  return tags;
};

const deriveObjective = (thought) => {
  if (!thought) return null;
  const first = thought.split(/[.\n]/)[0]?.trim();
  if (!first || first.length < 3) return null;
  return first.length > 120 ? `${first.substring(0, 117)}...` : first;
};

const deriveResolution = (steps) => {
  if (!steps || steps.length === 0) return null;
  const firstNonReply = steps.find((step) => step.command_id !== 'reply');
  if (!firstNonReply) return null;
  return firstNonReply.reason || formatCommandId(firstNonReply.command_id || firstNonReply.command);
};

const formatCommandId = (commandId) => {
  if (!commandId) return '';
  return commandId
    .replace(/^command_center\.(exec|read)\./, '')
    .replace(/[._]/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

// --- Animations ---

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(-4px); }
  to { opacity: 1; transform: translateY(0); }
`;

const pulse = keyframes`
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.5); opacity: 0.5; }
`;

const dotsAnimation = keyframes`
  0%, 33% { content: '.'; }
  34%, 66% { content: '..'; }
  67%, 100% { content: '...'; }
`;

const blink = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
`;

// --- Styled Components ---

// Matches AppOutputCard so the plan and the "App opened" card read as siblings
// in the stream — same subtle surface, no bold bar, no colored accent stripe.
// Capped narrow and left-aligned so these system cards don't stretch across the
// full conversation column (they stay compact like in the Command Center).
const Container = styled.section`
  background: linear-gradient(135deg, var(--sommatic-bg-surface, #fdfbfb) 0%, var(--sommatic-bg-muted, #ebedee) 100%);
  border-radius: 12px;
  border: 1px solid var(--sommatic-border, #e0e0e0);
  margin-bottom: 12px;
  font-family: inherit;
  overflow: hidden;
  max-width: 400px;
`;

// Same translucent-white header as AppOutputCard. Status is conveyed by the
// small badge on the right, not by a bold bar or a colored accent stripe.
const PlanHeader = styled.header`
  padding: 10px 16px;
  cursor: pointer;
  user-select: none;
  background-color: color-mix(in srgb, var(--sommatic-bg-surface, #fff) 50%, transparent);
  display: flex;
  align-items: center;
  justify-content: space-between;
  transition: background-color 0.2s;
  border-radius: 12px 12px ${(props) => (props.$expanded ? '0 0' : '12px 12px')};

  &:hover {
    background-color: color-mix(in srgb, var(--sommatic-bg-surface, #fff) 80%, transparent);
  }
`;

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
`;

const HeaderRight = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
`;

const HeaderIcon = styled.span`
  display: inline-flex;
  align-items: center;
  color: var(--sommatic-text-secondary, #6b7280);

  svg {
    font-size: 1.1rem;
  }
`;

// Shared title style across the plan and app cards: sentence case, subtle small
// size, same weight and muted color so the two system cards read as one family.
const PlanTitle = styled.span`
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--sommatic-text-secondary, #6b7280);
  white-space: nowrap;
`;

const PlanIdLabel = styled.span`
  font-size: 0.7rem;
  font-weight: 500;
  color: ${COLORS.textMuted};
  font-family: 'Roboto Mono', monospace;
  white-space: nowrap;
`;

const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.7rem;
  font-weight: 600;
  color: ${(props) => STATUS_COLORS[props.$status] || COLORS.textSecondary};
  white-space: nowrap;

  &::before {
    content: '';
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background-color: ${(props) => STATUS_COLORS[props.$status] || COLORS.textSecondary};
  }
`;

const Duration = styled.span`
  font-size: 0.65rem;
  color: ${COLORS.textMuted};
  font-family: 'Roboto Mono', monospace;
  white-space: nowrap;
`;

const ChevronWrapper = styled.div`
  color: ${COLORS.textMuted};
  display: flex;
  align-items: center;
  font-size: 1rem;

  svg {
    font-size: 1.1rem;
  }
`;

const Content = styled.div`
  animation: ${fadeIn} 0.3s ease-in-out;
`;

// Spec-sheet layout: one padded body, label-left / value-right rows,
// no internal dividers. Reads as metadata instead of stacked sections.
const PlanBody = styled.div`
  padding: 12px 16px 14px;
  border-top: 1px solid var(--sommatic-border, rgba(0, 0, 0, 0.05));
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const MetaRow = styled.div`
  display: grid;
  grid-template-columns: 84px minmax(0, 1fr);
  column-gap: 12px;
  align-items: baseline;
`;

const MetaLabel = styled.div`
  font-size: 0.6rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: ${COLORS.textMuted};
  line-height: 1.7;
  white-space: nowrap;
`;

const MetaValue = styled.div`
  font-size: 0.8rem;
  font-weight: 400;
  color: ${COLORS.textPrimary};
  line-height: 1.45;
`;

const ThoughtText = styled.p`
  font-size: 0.8rem;
  color: ${COLORS.textSecondary};
  line-height: 1.45;
  margin: 0;
  font-style: italic;
`;

const StepsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const StepRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 8px;
`;

const bulletSuccess = css`
  background-color: ${COLORS.success};
  border-color: ${COLORS.success};
`;

const bulletError = css`
  background-color: ${COLORS.error};
  border-color: ${COLORS.error};
`;

const bulletRunning = css`
  background-color: ${COLORS.purple};
  border-color: ${COLORS.purple};
  animation: ${pulse} 1.5s ease-in-out infinite;
`;

const bulletPending = css`
  background-color: transparent;
  border-color: ${COLORS.textMuted};
`;

const getBulletStyles = (status) => {
  switch (status) {
    case 'success':
      return bulletSuccess;
    case 'error':
      return bulletError;
    case 'running':
      return bulletRunning;
    default:
      return bulletPending;
  }
};

const StepDot = styled.span`
  width: 7px;
  height: 7px;
  border-radius: 50%;
  border: 1.5px solid;
  margin-top: 5px;
  flex-shrink: 0;
  transition: all 0.3s ease;
  ${(props) => getBulletStyles(props.$status)}
`;

const StepLabel = styled.span`
  font-size: 0.8rem;
  font-weight: ${(props) => (props.$status === 'running' ? 600 : 400)};
  color: ${(props) => {
    if (props.$status === 'pending') return COLORS.textMuted;
    if (props.$status === 'running') return COLORS.textPrimary;
    return COLORS.textPrimary;
  }};
  transition: color 0.3s ease, font-weight 0.3s ease;
  text-transform: capitalize;
`;

const StepDescription = styled.div`
  font-size: 0.75rem;
  color: ${COLORS.textSecondary};
  margin-top: 1px;
  animation: ${fadeIn} 0.4s ease-out;
`;

const TagsWrap = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
`;

const InfoChip = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.6rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: ${(props) => props.$color || TAG_FALLBACK_COLOR};
  padding: 2px 8px;
  border: 1px solid ${(props) => (props.$color || TAG_FALLBACK_COLOR) + '40'};
  border-radius: 999px;
  background-color: ${(props) => (props.$color || TAG_FALLBACK_COLOR) + '10'};

  &::before {
    content: '';
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background-color: ${(props) => props.$color || TAG_FALLBACK_COLOR};
    flex-shrink: 0;
  }
`;

const AnimatedDots = styled.span`
  &::after {
    content: '.';
    animation: ${dotsAnimation} 1.2s steps(3, end) infinite;
  }
`;

const BlinkingCursor = styled.span`
  display: inline-block;
  width: 2px;
  height: 1em;
  background-color: ${COLORS.purple};
  margin-left: 2px;
  vertical-align: text-bottom;
  animation: ${blink} 1s step-end infinite;
`;

const ThoughtProcess = ({
  thought,
  plan = [],
  durationMs,
  isStreaming = false,
  isExecuting = false,
  defaultExpanded = true,
  objective,
  resolution,
  planId,
  tags,
}) => {
  const { labels, format } = useSommaticLabels('chat');
  const copy = labels.thoughtProcess;

  const initiallyActive = inferPlanStatus(plan, isStreaming || isExecuting) === 'active';
  const [isExpanded, setIsExpanded] = useState(defaultExpanded && initiallyActive);
  const userToggledRef = useRef(false);
  const wasActiveRef = useRef(initiallyActive);

  // Auto-collapse once execution finishes (active -> terminal). Open while
  // running, collapsed when done — unless the user manually toggled it.
  useEffect(() => {
    const active = inferPlanStatus(plan, isStreaming || isExecuting) === 'active';
    if (wasActiveRef.current && !active && !userToggledRef.current) {
      setIsExpanded(false);
    }
    wasActiveRef.current = active;
  }, [isStreaming, isExecuting, plan]);

  const handleToggle = () => {
    userToggledRef.current = true;
    setIsExpanded((prev) => !prev);
  };

  if (!isStreaming && !isExecuting && !thought && (!plan || plan.length === 0)) {
    return null;
  }

  const durationSeconds = durationMs ? (durationMs / 1000).toFixed(1) : null;
  const displayObjective = objective || deriveObjective(thought);
  const displayResolution = resolution || deriveResolution(plan);
  const displayPlanStatus = inferPlanStatus(plan, isStreaming || isExecuting);
  const displayTags = tags || inferTags(plan, copy);

  return (
    <Container>
      <PlanHeader onClick={handleToggle} $expanded={isExpanded}>
        <HeaderLeft>
          <HeaderIcon>
            <Checklist />
          </HeaderIcon>
          <PlanTitle>{copy.title}</PlanTitle>
          {planId && <PlanIdLabel>/ {planId}</PlanIdLabel>}
        </HeaderLeft>
        <HeaderRight>
          {isStreaming && !durationSeconds ? (
            <Duration>
              {copy.thinking}
              <AnimatedDots />
            </Duration>
          ) : (
            <StatusBadge $status={displayPlanStatus}>{copy.status[displayPlanStatus]}</StatusBadge>
          )}
          {durationSeconds && <Duration>{format(copy.duration, { seconds: durationSeconds })}</Duration>}
          <ChevronWrapper>{isExpanded ? <KeyboardArrowUp /> : <KeyboardArrowDown />}</ChevronWrapper>
        </HeaderRight>
      </PlanHeader>

      {isExpanded && (
        <Content>
          <PlanBody>
            {displayObjective && (
              <MetaRow>
                <MetaLabel>{copy.objective}</MetaLabel>
                <MetaValue>
                  {displayObjective}
                  {isStreaming && !plan.length && <BlinkingCursor />}
                </MetaValue>
              </MetaRow>
            )}

            {displayResolution && (
              <MetaRow>
                <MetaLabel>{copy.resolution}</MetaLabel>
                <MetaValue>{displayResolution}</MetaValue>
              </MetaRow>
            )}

            {thought && !displayObjective && (
              <ThoughtText>
                {thought}
                {isStreaming && <BlinkingCursor />}
              </ThoughtText>
            )}

            {isStreaming && !thought && !displayObjective && (
              <ThoughtText>
                <BlinkingCursor />
              </ThoughtText>
            )}

            {plan.length > 0 && (
              <MetaRow>
                <MetaLabel>{copy.steps}</MetaLabel>
                <StepsList>
                  {plan.map((step, index) => (
                    <StepRow key={`${step.command_id || step.command}-${index}`}>
                      <StepDot $status={step.status || 'pending'} />
                      <div>
                        <StepLabel $status={step.status || 'pending'}>
                          {formatCommandId(step.command_id || step.command)}
                        </StepLabel>
                        {step.status === 'running' && step.reason && <StepDescription>{step.reason}</StepDescription>}
                      </div>
                    </StepRow>
                  ))}
                </StepsList>
              </MetaRow>
            )}

            {displayTags.length > 0 && (
              <MetaRow>
                <MetaLabel>{copy.tags}</MetaLabel>
                <TagsWrap>
                  {displayTags.map((tag, index) => (
                    <InfoChip key={index} $color={tag.color}>
                      {tag.label}
                    </InfoChip>
                  ))}
                </TagsWrap>
              </MetaRow>
            )}
          </PlanBody>
        </Content>
      )}
    </Container>
  );
};

export default ThoughtProcess;
