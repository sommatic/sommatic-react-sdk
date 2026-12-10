import React, { useEffect, useMemo, useState } from 'react';
import styled from 'styled-components';
import { Button, TextField, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { PlayArrowOutlined as RunIcon, ReportProblemOutlined as WarningIcon } from '@mui/icons-material';

import { ruleTagsOf } from '../models/policy.model.js';
import { evaluatePolicyText } from './policy.evaluation.js';
import PolicyDialog from './PolicyDialog.component.jsx';
import { Hint, Pill, SectionLabel, Tag, primaryButtonSx, segmentedSx, severityToneOf } from './policy.styles.js';

const Hit = styled.article.attrs({ className: 'd-flex align-items-start' })`
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid var(--sommatic-border, #e4e8ef);
  border-radius: 10px;
`;

const HitName = styled.strong`
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: var(--sommatic-text-primary, #1f2937);
`;

const HitDetail = styled.span`
  display: block;
  margin-top: 2px;
  font-size: 12px;
  line-height: 1.45;
  color: var(--sommatic-text-secondary, #4b5563);
  overflow-wrap: anywhere;

  mark {
    padding: 0 2px;
    border-radius: 3px;
    background: #fef3c7;
    color: #92400e;
  }
`;

const Warning = styled.div.attrs({ className: 'd-flex align-items-start' })`
  gap: 6px;
  padding: 8px 10px;
  border-radius: 6px;
  background: #fffbeb;
  color: #92400e;
  font-size: 12px;
  line-height: 1.4;
`;

const RuleNames = styled.ul.attrs({ className: 'd-flex flex-wrap list-unstyled m-0' })`
  gap: 6px;
`;

// A quick check without any model: keyword and pattern rules are matched here; the rest are listed up front as not
// covered, and the test is off when no rule can be checked. When the policy runs, the AI judges every rule from the
// policy text. Nothing is saved.
function PolicyTestDialog({ open, structured, copy, format, onClose }) {
  // -----------------------------------------------------
  // 2. Models / State
  // -----------------------------------------------------
  const [target, setTarget] = useState('output');
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const labels = copy.test || {};
  const tags = ruleTagsOf(structured);
  const severityValues = structured?.structure?.severity_values || [];
  const [quoteOpen, quoteClose] = format(labels.matched, { snippet: '\u0000' }).split('\u0000');
  // Which rules this test can check for the chosen side, known before anything is typed.
  const coverage = useMemo(() => evaluatePolicyText(structured, '', target), [structured, target]);
  const hasCheckableRules = coverage.checked > 0;

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const nameOf = (rule) => [tags[rule.id], rule.name || copy.untitledRule].filter(Boolean).join(' ');

  const run = () => setResult(evaluatePolicyText(structured, text, target));

  const changeTarget = (event, next) => {
    if (!next) {
      return;
    }
    setTarget(next);
    setResult(null);
  };

  // -----------------------------------------------------
  // 6. Lifecycle
  // -----------------------------------------------------
  useEffect(() => {
    if (open) {
      setResult(null);
    }
  }, [open]);

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <PolicyDialog open={open} onClose={onClose} title={labels.title} subtitle={labels.subtitle} closeLabel={copy.close}>
      <div className="d-flex flex-column gap-3">
        <ToggleButtonGroup
          exclusive
          size="small"
          aria-label={labels.target}
          value={target}
          onChange={changeTarget}
          sx={{ ...segmentedSx, alignSelf: 'flex-start' }}
        >
          <ToggleButton value="input">{labels.userMessage}</ToggleButton>
          <ToggleButton value="output">{labels.modelResponse}</ToggleButton>
        </ToggleButtonGroup>
        <TextField
          multiline
          minRows={4}
          fullWidth
          label={labels.input}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setResult(null);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && (event.metaKey || event.ctrlKey) && text.trim() && hasCheckableRules) {
              event.preventDefault();
              run();
            }
          }}
        />
        <Button
          variant="contained"
          startIcon={<RunIcon sx={{ fontSize: 16 }} />}
          disabled={!text.trim() || !hasCheckableRules}
          onClick={run}
          sx={{ ...primaryButtonSx, alignSelf: 'flex-start' }}
        >
          {labels.run}
        </Button>
        {!hasCheckableRules && <Hint>{labels.nothingToTest}</Hint>}
      </div>

      {result && (
        <section className="d-flex flex-column gap-2" aria-live="polite">
          {result.triggered.length ? (
            <SectionLabel>{format(labels.triggered, { count: result.triggered.length })}</SectionLabel>
          ) : (
            <Hint>{format(labels.noneTriggered, { count: result.checked })}</Hint>
          )}
          {result.triggered.map((hit) => (
            <Hit key={hit.rule.id}>
              {hit.rule.severity && <Pill $tone={severityToneOf(severityValues, hit.rule.severity)}>{hit.rule.severity}</Pill>}
              <div className="flex-grow-1">
                <HitName>
                  {tags[hit.rule.id] && <Tag className="me-1">{tags[hit.rule.id]}</Tag>}
                  {hit.rule.name || copy.untitledRule}
                </HitName>
                <HitDetail>
                  {quoteOpen}
                  {hit.before}
                  <mark>{hit.match}</mark>
                  {hit.after}
                  {quoteClose}
                  {hit.rule.action && <span className="d-block mt-1">{hit.rule.action}</span>}
                </HitDetail>
              </div>
            </Hit>
          ))}
          {result.invalidPatterns.map((entry) => (
            <Warning key={`${entry.rule.id}-${entry.pattern}`}>
              <WarningIcon sx={{ fontSize: 14, mt: '1px' }} />
              <span>
                {nameOf(entry.rule)}: {format(labels.invalidPattern, { pattern: entry.pattern })}
              </span>
            </Warning>
          ))}
        </section>
      )}

      {coverage.incomplete.length > 0 && (
        <section className="d-flex flex-column gap-2">
          <SectionLabel>{labels.incomplete}</SectionLabel>
          <RuleNames>
            {coverage.incomplete.map((rule) => (
              <li key={rule.id}>
                <Pill>{nameOf(rule)}</Pill>
              </li>
            ))}
          </RuleNames>
        </section>
      )}

      {coverage.aiEvaluated.length > 0 && (
        <section className="d-flex flex-column gap-2">
          <SectionLabel>{labels.aiEvaluated}</SectionLabel>
          <Hint>{labels.aiEvaluatedHint}</Hint>
          <RuleNames>
            {coverage.aiEvaluated.map((rule) => (
              <li key={rule.id}>
                <Pill>{nameOf(rule)}</Pill>
              </li>
            ))}
          </RuleNames>
        </section>
      )}
    </PolicyDialog>
  );
}

export default PolicyTestDialog;
