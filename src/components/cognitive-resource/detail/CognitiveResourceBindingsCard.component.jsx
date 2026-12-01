import React from 'react';
import { Card, CardContent, Chip, Divider, List, ListItem, ListItemText, ListItemIcon } from '@mui/material';
import { styled } from '@mui/material/styles';
import { Link as LinkIcon } from '@mui/icons-material';
import { useSommaticLabels } from '../../../i18n/SommaticLocale.context.jsx';

const StyledCard = styled(Card)(() => ({
  borderRadius: '12px',
  height: '100%',
  boxShadow: 'none',
  border: '1px solid var(--sommatic-border, #E5E7EB)',
}));

function CognitiveResourceBindingsCard({ bindings = [], ui = {} }) {
  const { locale, labels, format } = useSommaticLabels('cognitiveResource');
  const copy = labels.bindingsCard || {};

  const grouped = (bindings || []).reduce((acc, binding) => {
    const type = binding.target_type || 'unknown';
    if (!acc[type]) {
      acc[type] = 0;
    }
    acc[type] += 1;
    return acc;
  }, {});

  const entries = Object.entries(grouped);

  const getTargetTypeLabel = (targetType) => {
    const fallback = targetType === 'unknown' ? labels.common?.unknown : targetType;
    const label = (labels.targetTypes?.[targetType] || fallback || targetType).replace(/-/g, ' ');
    return label.charAt(0).toUpperCase() + label.slice(1);
  };

  return (
    <StyledCard>
      <CardContent>
        <h5 className="fw-bold mb-2">{ui?.bindingsTitle || labels.common?.bindings}</h5>

        {entries.length === 0 ? (
          <p className="text-muted small fst-italic m-0">{copy.empty}</p>
        ) : (
          <List dense disablePadding>
            {entries.map(([targetType, count], index) => (
              <React.Fragment key={targetType}>
                <ListItem sx={{ px: 0 }}>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <LinkIcon sx={{ fontSize: 18, color: 'var(--sommatic-text-secondary, #6B7280)' }} />
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <span
                        className="small fw-medium text-body"
                        style={{ textTransform: locale === 'en' ? 'capitalize' : 'none' }}
                      >
                        {getTargetTypeLabel(targetType)}
                      </span>
                    }
                  />
                  <Chip
                    label={count}
                    size="small"
                    sx={{
                      height: 20,
                      fontSize: '10px',
                      bgcolor: 'var(--sommatic-bg-muted, #F3F4F6)',
                      color: 'var(--sommatic-text-primary, #374151)',
                    }}
                  />
                </ListItem>
                {index < entries.length - 1 && <Divider component="li" />}
              </React.Fragment>
            ))}
          </List>
        )}

        <p className="small text-muted m-0 mt-2">{format(copy.total, { count: bindings.length })}</p>
      </CardContent>
    </StyledCard>
  );
}

export default CognitiveResourceBindingsCard;
