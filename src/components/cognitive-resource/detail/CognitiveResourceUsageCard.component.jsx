import React from 'react';
import { Card, CardContent, Chip } from '@mui/material';
import { styled } from '@mui/material/styles';
import { useSommaticLabels } from '../../../i18n/SommaticLocale.context.jsx';
import { CheckCircleOutline as CheckCircleOutlineIcon } from '@mui/icons-material';
import { CancelOutlined as CancelOutlinedIcon } from '@mui/icons-material';

const StyledCard = styled(Card)(() => ({
  borderRadius: '12px',
  height: '100%',
  boxShadow: 'none',
  border: '1px solid var(--sommatic-border, #E5E7EB)',
}));

function CognitiveResourceUsageCard({ resource = {}, ui = {} }) {
  const { labels } = useSommaticLabels('cognitiveResource');
  const copy = labels.usageCard || {};
  const capabilityCopy = labels.capabilities || {};

  if (!resource) {
    return null;
  }

  const capabilities = resource.capabilities || {};
  const modes = capabilities.allowed_usage_modes || [];

  const flags = [
    { key: 'searchable', label: capabilityCopy.searchable, value: capabilities.is_searchable },
    { key: 'bindable', label: capabilityCopy.bindable, value: capabilities.is_bindable },
    { key: 'executableRef', label: capabilityCopy.executableRef, value: capabilities.is_executable_reference },
    { key: 'versionLocked', label: capabilityCopy.versionLocked, value: capabilities.is_version_locked },
  ];

  return (
    <StyledCard>
      <CardContent>
        <h5 className="fw-bold mb-2">{ui?.usageTitle || copy.title}</h5>

        {modes.length > 0 && (
          <section className="mb-3">
            <h6 className="text-muted small mb-1">{copy.usageModes}</h6>
            <div className="d-flex flex-wrap gap-1">
              {modes.map((mode) => (
                <Chip
                  key={mode}
                  label={labels.modeValues?.[mode] || mode}
                  size="small"
                  sx={{
                    fontSize: '11px',
                    height: 22,
                    backgroundColor: '#F5F3FF',
                    color: '#6D28D9',
                  }}
                />
              ))}
            </div>
          </section>
        )}

        <h6 className="text-muted small mb-1">{copy.flags}</h6>
        {flags.map((flag) => (
          <div key={flag.key} className="d-flex align-items-center gap-2 py-1 small text-body">
            {flag.value ? (
              <CheckCircleOutlineIcon sx={{ fontSize: 16, color: '#30BBB7' }} />
            ) : (
              <CancelOutlinedIcon sx={{ fontSize: 16, color: 'var(--sommatic-text-tertiary, #9ca3af)' }} />
            )}
            {flag.label}
          </div>
        ))}
      </CardContent>
    </StyledCard>
  );
}

export default CognitiveResourceUsageCard;
