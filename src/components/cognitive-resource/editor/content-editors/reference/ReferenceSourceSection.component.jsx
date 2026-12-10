import React, { useEffect, useMemo } from 'react';
import { Autocomplete, IconButton, TextField } from '@mui/material';
import { CheckCircleOutlined as AvailableIcon, OpenInNewOutlined as OpenLinkIcon } from '@mui/icons-material';
import { useSommaticLabels } from '../../../../../i18n/SommaticLocale.context.jsx';

import LinkPreviewCard from './LinkPreviewCard.component.jsx';
import ReferenceInfoTip from './ReferenceInfoTip.component.jsx';
import { countryNames } from './jurisdictions.js';
import useLinkPreview from './useLinkPreview.hook.js';
import { isWebAddress } from './reference.utils.js';
import { blockAnchor } from '../../../cognitiveResource.utils.js';
import { REFERENCE_SECTION_IDS } from '../models/reference.model.js';
import { FieldLabel, Section, SectionBody, SectionHeader, SectionTitle, StatusChip } from './ReferenceEditor.styles.js';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function ReferenceSourceSection({ url, data, onUrlChange, onDataChange }) {
  // -----------------------------------------------------
  // 1. Hooks
  // -----------------------------------------------------
  const { labels, intlLocale } = useSommaticLabels('cognitiveResource');
  const copy = labels.referenceEditor || {};
  const { status, preview } = useLinkPreview(url);

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const validUrl = isWebAddress(url);
  const countries = useMemo(() => countryNames(intlLocale), [intlLocale]);
  // A date the browser can show in a date field; anything else written earlier stays editable as text.
  const effectiveFromType = !data.effective_from || ISO_DATE.test(data.effective_from) ? 'date' : 'text';

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const labelOf = (text, info) => (
    <FieldLabel>
      {text}
      <ReferenceInfoTip info={info} />
    </FieldLabel>
  );

  // Every source field keeps its name above it, with its info icon, and shows an example while empty.
  const fieldProps = (field, text, info, placeholder) => ({
    label: labelOf(text, info),
    placeholder,
    value: data[field] || '',
    onChange: (event) => onDataChange({ [field]: event.target.value }),
    InputLabelProps: { shrink: true },
    size: 'small',
    fullWidth: true,
  });

  // -----------------------------------------------------
  // 6. Lifecycle
  // -----------------------------------------------------
  // Empty fields take what the page says about itself as soon as the link is read: its title, and its publisher when
  // the site names itself (not just its domain). A value already written is never replaced.
  useEffect(() => {
    if (!preview) {
      return;
    }

    const patch = {};
    if (preview.title && !data.title) {
      patch.title = preview.title;
    }
    if (preview.site_name && preview.site_name !== preview.domain && !data.publisher) {
      patch.publisher = preview.site_name;
    }
    if (!Object.keys(patch).length) {
      return;
    }
    onDataChange(patch);
  }, [preview]);

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <Section id={blockAnchor(REFERENCE_SECTION_IDS.source)}>
      <SectionHeader>
        <SectionTitle>{copy.sourceSection}</SectionTitle>
        {status === 'ready' && (
          <StatusChip>
            <AvailableIcon sx={{ fontSize: 13 }} />
            {copy.linkAvailable}
          </StatusChip>
        )}
      </SectionHeader>
      <SectionBody>
        <section className="d-flex gap-2 align-items-start">
          <TextField
            label={copy.url}
            placeholder={copy.urlPlaceholder}
            value={url}
            onChange={(event) => onUrlChange(event.target.value)}
            size="small"
            fullWidth
            inputProps={{ inputMode: 'url' }}
          />
          <IconButton
            component="a"
            href={validUrl ? url.trim() : undefined}
            target="_blank"
            rel="noopener noreferrer"
            disabled={!validUrl}
            aria-label={copy.openLink}
            title={copy.openLink}
            sx={{ border: '1px solid var(--sommatic-border-strong, #D1D5DB)', borderRadius: '8px', width: 40, height: 40 }}
          >
            <OpenLinkIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </section>

        <LinkPreviewCard
          status={status}
          preview={preview}
          canUseTitle={!data.title}
          onUseTitle={(title) => onDataChange({ title })}
        />

        <section className="row g-3">
          <div className="col-12">
            <TextField {...fieldProps('title', copy.title, copy.titleInfo, copy.titlePlaceholder)} />
          </div>
          <div className="col-md-6">
            <TextField {...fieldProps('publisher', copy.publisher, copy.publisherInfo, copy.publisherPlaceholder)} />
          </div>
          <div className="col-md-6">
            <Autocomplete
              freeSolo
              options={countries}
              inputValue={data.jurisdiction || ''}
              onInputChange={(event, value) => onDataChange({ jurisdiction: value })}
              size="small"
              fullWidth
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={labelOf(copy.jurisdiction, copy.jurisdictionInfo)}
                  placeholder={copy.jurisdictionPlaceholder}
                  InputLabelProps={{ ...params.InputLabelProps, shrink: true }}
                />
              )}
            />
          </div>
          <div className="col-md-6">
            <TextField type={effectiveFromType} {...fieldProps('effective_from', copy.effectiveFrom, copy.effectiveFromInfo)} />
          </div>
          <div className="col-md-6">
            <TextField {...fieldProps('citation', copy.citation, copy.citationInfo, copy.citationPlaceholder)} />
          </div>
        </section>
      </SectionBody>
    </Section>
  );
}

export default ReferenceSourceSection;
