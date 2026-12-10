import React, { useMemo } from 'react';
import styled from 'styled-components';
import { useSommaticLabels } from '../../../../../i18n/SommaticLocale.context.jsx';

import { profileColumn } from './dataset.utils.js';

const Profile = styled.section`
  border: 1px solid var(--sommatic-border, #e5e7eb);
  border-radius: 10px;
  padding: 12px;
  background: var(--sommatic-bg-surface, #ffffff);
`;

const Title = styled.span`
  display: block;
  margin-bottom: 8px;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--sommatic-text-secondary, #6b7280);
`;

const Histogram = styled.section`
  display: flex;
  align-items: flex-end;
  gap: 4px;
  height: 48px;
  margin-bottom: 4px;
`;

const Bar = styled.span`
  flex: 1;
  height: ${(props) => props.$height}%;
  min-height: 2px;
  border-radius: 3px 3px 0 0;
  background: ${(props) => (props.$peak ? '#3a2e4f' : '#cfc7dd')};
`;

const Range = styled.section`
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 0.7rem;
  color: var(--sommatic-text-secondary, #6b7280);
`;

const Stats = styled.dl`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 6px 16px;
  margin: 0;

  div {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    padding: 4px 0;
    border-bottom: 1px solid var(--sommatic-border-subtle, #f1f3f7);
    font-size: 0.75rem;
  }

  dt {
    font-weight: 400;
    color: var(--sommatic-text-secondary, #4b5563);
  }

  dd {
    margin: 0;
    color: var(--sommatic-text-primary, #1f2937);
    font-variant-numeric: tabular-nums;
  }
`;

const TopValues = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 8px 0 0;
  padding: 0;
  list-style: none;

  li {
    display: inline-flex;
    gap: 6px;
    max-width: 100%;
    padding: 2px 8px;
    border-radius: 999px;
    background: var(--sommatic-bg-muted, #f3f4f6);
    font-size: 0.75rem;
    color: var(--sommatic-text-primary, #374151);
  }

  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  small {
    color: var(--sommatic-text-secondary, #6b7280);
  }
`;

const Muted = styled.p`
  margin: 0;
  font-size: 0.75rem;
  color: var(--sommatic-text-secondary, #6b7280);
`;

// What the column holds, computed from the rows: how full, how varied, its range and its most frequent values.
function DatasetColumnProfile({ column, rows }) {
  // -----------------------------------------------------
  // 1. Hooks
  // -----------------------------------------------------
  const { labels, format, intlLocale } = useSommaticLabels('cognitiveResource');
  const copy = labels.datasetEditor || {};

  // -----------------------------------------------------
  // 2. Models / State
  // -----------------------------------------------------
  const profile = useMemo(() => profileColumn(rows, column), [rows, column]);

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const numberFormat = new Intl.NumberFormat(intlLocale, { maximumFractionDigits: 2 });
  const percentFormat = new Intl.NumberFormat(intlLocale, { style: 'percent' });
  const isNumber = column.type === 'number' && profile.min !== null;
  const peak = Math.max(...profile.histogram, 0);
  const name = column.label || column.key;

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  if (profile.total === 0) {
    return (
      <Profile>
        <Title>{copy.profile}</Title>
        <Muted>{copy.profileNoRows}</Muted>
      </Profile>
    );
  }

  return (
    <Profile>
      <Title>{copy.profile}</Title>
      {isNumber && profile.histogram.length > 0 && (
        <>
          <Histogram role="img" aria-label={format(copy.histogram, { column: name })}>
            {profile.histogram.map((count, index) => (
              <Bar key={index} $height={peak ? (count / peak) * 100 : 0} $peak={count === peak} />
            ))}
          </Histogram>
          <Range>
            <span>{numberFormat.format(profile.min)}</span>
            <span>{numberFormat.format(profile.max)}</span>
          </Range>
        </>
      )}
      <Stats>
        <div>
          <dt>{copy.profileEmpty}</dt>
          <dd>{percentFormat.format(profile.emptyPercent / 100)}</dd>
        </div>
        <div>
          <dt>{copy.profileDistinct}</dt>
          <dd>{numberFormat.format(profile.distinct)}</dd>
        </div>
        {isNumber && (
          <>
            <div>
              <dt>{copy.profileMin}</dt>
              <dd>{numberFormat.format(profile.min)}</dd>
            </div>
            <div>
              <dt>{copy.profileMax}</dt>
              <dd>{numberFormat.format(profile.max)}</dd>
            </div>
            <div>
              <dt>{copy.profileMean}</dt>
              <dd>{numberFormat.format(profile.mean)}</dd>
            </div>
          </>
        )}
      </Stats>
      {!isNumber && profile.top.length > 0 && (
        <TopValues aria-label={copy.profileTop}>
          {profile.top.map((entry) => (
            <li key={entry.value} title={entry.value}>
              <span>{entry.value}</span>
              <small>{numberFormat.format(entry.count)}</small>
            </li>
          ))}
        </TopValues>
      )}
    </Profile>
  );
}

export default DatasetColumnProfile;
