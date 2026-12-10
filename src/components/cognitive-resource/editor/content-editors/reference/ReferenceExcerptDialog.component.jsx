import React, { useEffect, useMemo, useRef, useState } from 'react';
import styled from 'styled-components';
import { Button, CircularProgress, Dialog, IconButton, InputAdornment, TextField } from '@mui/material';
import {
  CloseOutlined as CloseIcon,
  ContentPasteOutlined as PasteIcon,
  MenuBookOutlined as ReaderIcon,
  SearchOutlined as SearchIcon,
} from '@mui/icons-material';
import { useSommaticLabels } from '../../../../../i18n/SommaticLocale.context.jsx';

import ReferenceSourceReader from './ReferenceSourceReader.component.jsx';
import useLinkReader from './useLinkReader.hook.js';
import { countMatches, domainOf, isWebAddress, pastedBlocksOf } from './reference.utils.js';

const Header = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 18px;
  border-bottom: 1px solid var(--sommatic-border, #e5e7eb);

  h3 {
    margin: 0;
    font-size: 1rem;
    font-weight: 600;
    color: var(--sommatic-text-primary, #1f2937);
  }

  p {
    margin: 0;
    font-size: 0.75rem;
    color: var(--sommatic-text-secondary, #6b7280);
  }
`;

const Body = styled.section`
  display: flex;
  flex-wrap: wrap;
  min-height: 560px;
`;

const SourcePane = styled.section`
  flex: 999 1 520px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--sommatic-border, #e5e7eb);
`;

const SourceBar = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  padding: 8px 18px;
  background: var(--sommatic-bg-muted, #f9fafb);
  border-bottom: 1px solid var(--sommatic-border-subtle, #eef0f4);
  font-size: 0.75rem;
  color: var(--sommatic-text-secondary, #374151);
`;

const SourceLabel = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
`;

const SourceMessage = styled.section`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  padding: 24px 28px;
  font-size: 0.85rem;
  color: var(--sommatic-text-secondary, #374151);
`;

const PasteArea = styled.section`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 18px;
`;

const ReaderNote = styled.p`
  margin: auto 0 0;
  padding: 10px 18px;
  font-size: 0.7rem;
  color: var(--sommatic-text-secondary, #6b7280);
  border-top: 1px solid var(--sommatic-border-subtle, #eef0f4);
`;

const Form = styled.form`
  flex: 1 1 320px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 18px;
`;

const Hint = styled.span`
  margin-top: -8px;
  font-size: 0.7rem;
  color: var(--sommatic-text-secondary, #6b7280);
`;

const FormActions = styled.section`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: auto;
`;

const LINK_BUTTON_SX = { alignSelf: 'flex-start', textTransform: 'none', fontSize: '0.75rem', color: '#3A2E4F', px: 0.75 };
const SEARCH_SX = {
  width: 220,
  '& .MuiInputBase-root': { fontSize: '0.75rem', backgroundColor: 'var(--sommatic-bg-surface, #fff)' },
};
const CANCEL_SX = { textTransform: 'none', color: 'var(--sommatic-text-secondary, #6B7280)' };
const PRIMARY_SX = {
  textTransform: 'none',
  fontWeight: 500,
  boxShadow: 'none',
  backgroundColor: '#3A2E4F',
  '&:hover': { backgroundColor: '#2D243E', boxShadow: 'none' },
};

const EMPTY_FORM = { quote: '', locator: '', note: '', locatorDetected: false };
const NO_BLOCKS = [];

const sourceMessageOf = (copy, hasUrl, status) => {
  if (!hasUrl) {
    return copy.readerNoUrl;
  }
  return status === 'ready' ? copy.readerEmpty : copy.readerFailed;
};

// A popup to quote a source: its readable text on the left, the excerpt on the right. Sources that cannot be read
// here (PDFs, pages that refuse it) are pasted by hand and quoted the same way.
function ReferenceExcerptDialog({ open, url, onClose, onAdd }) {
  // -----------------------------------------------------
  // 1. Hooks
  // -----------------------------------------------------
  const { labels, format } = useSommaticLabels('cognitiveResource');
  const copy = labels.referenceEditor || {};
  const hasUrl = isWebAddress(url);
  const reader = useLinkReader(url, open && hasUrl);

  // -----------------------------------------------------
  // 2. Models / State
  // -----------------------------------------------------
  const [form, setForm] = useState(EMPTY_FORM);
  const [pastedText, setPastedText] = useState('');
  const [pastedBlocks, setPastedBlocks] = useState(null);

  // -----------------------------------------------------
  // 3. UI States
  // -----------------------------------------------------
  const [pasting, setPasting] = useState(false);
  const [query, setQuery] = useState('');

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const quoteRef = useRef(null);
  const blocks = pastedBlocks || (reader.status === 'ready' ? reader.blocks : NO_BLOCKS);
  const matches = useMemo(() => countMatches(blocks, query), [blocks, query]);
  const canSubmit = form.quote.trim().length > 0;

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const updateForm = (patch) => setForm((current) => ({ ...current, ...patch }));

  const quotePassage = ({ quote, locator }) => {
    updateForm({ quote, locator, locatorDetected: Boolean(locator) });
    quoteRef.current?.focus();
  };

  const startPasting = () => {
    setPasting(true);
    setPastedBlocks(null);
  };

  const readPastedText = () => {
    const nextBlocks = pastedBlocksOf(pastedText);
    if (nextBlocks.length === 0) {
      return;
    }
    setPastedBlocks(nextBlocks);
    setPasting(false);
  };

  const backToReader = () => {
    setPasting(false);
    setPastedBlocks(null);
  };

  const submit = (event) => {
    event.preventDefault();
    if (!canSubmit) {
      return;
    }
    onAdd({ quote: form.quote.trim(), locator: form.locator.trim(), note: form.note.trim() });
  };

  // -----------------------------------------------------
  // 6. Lifecycle
  // -----------------------------------------------------
  useEffect(() => {
    if (!open) {
      return;
    }
    setForm(EMPTY_FORM);
    setPastedText('');
    setPastedBlocks(null);
    setPasting(false);
    setQuery('');
  }, [open]);

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  const sourceLabel = pastedBlocks ? copy.pastedView : format(copy.readerView, { domain: domainOf(url) });
  const showReader = !pasting && blocks.length > 0;

  const renderSourceState = () => {
    if (pasting) {
      return (
        <PasteArea>
          <TextField
            label={copy.pasteAreaLabel}
            placeholder={copy.pasteAreaPlaceholder}
            value={pastedText}
            onChange={(event) => setPastedText(event.target.value)}
            multiline
            minRows={14}
            maxRows={22}
            fullWidth
            autoFocus
          />
          <Button
            variant="contained"
            size="small"
            sx={{ ...PRIMARY_SX, alignSelf: 'flex-end' }}
            disabled={!pastedText.trim()}
            onClick={readPastedText}
          >
            {copy.readPastedText}
          </Button>
        </PasteArea>
      );
    }

    if (showReader) {
      return <ReferenceSourceReader blocks={blocks} query={query} onQuote={quotePassage} />;
    }

    if (hasUrl && reader.status === 'loading') {
      return (
        <SourceMessage role="status">
          <span className="d-inline-flex align-items-center gap-2">
            <CircularProgress size={16} sx={{ color: '#3A2E4F' }} />
            {copy.readerLoading}
          </span>
        </SourceMessage>
      );
    }

    return (
      <SourceMessage>
        {sourceMessageOf(copy, hasUrl, reader.status)}
        <Button size="small" startIcon={<PasteIcon sx={{ fontSize: 16 }} />} sx={LINK_BUTTON_SX} onClick={startPasting}>
          {copy.pasteManually}
        </Button>
      </SourceMessage>
    );
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={false}
      aria-labelledby="reference-excerpt-dialog-title"
      PaperProps={{ sx: { width: 'min(1120px, 96vw)', borderRadius: '14px', overflow: 'hidden' } }}
    >
      <Header>
        <section>
          <h3 id="reference-excerpt-dialog-title">{copy.addExcerpt}</h3>
          <p>{copy.dialogSubtitle}</p>
        </section>
        <IconButton size="small" aria-label={copy.close} title={copy.close} onClick={onClose}>
          <CloseIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </Header>
      <Body>
        <SourcePane>
          <SourceBar>
            <SourceLabel>
              <ReaderIcon sx={{ fontSize: 14 }} />
              {pasting ? copy.pasteAreaLabel : sourceLabel}
            </SourceLabel>
            {showReader && (
              <TextField
                size="small"
                placeholder={copy.searchSource}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                inputProps={{ 'aria-label': copy.searchSource }}
                helperText={query.trim() ? format(copy.searchMatches, { count: matches }) : undefined}
                sx={SEARCH_SX}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ fontSize: 14 }} />
                    </InputAdornment>
                  ),
                }}
              />
            )}
            {(pasting || pastedBlocks) && reader.status === 'ready' && reader.blocks.length > 0 && (
              <Button size="small" sx={LINK_BUTTON_SX} onClick={backToReader}>
                {copy.backToReader}
              </Button>
            )}
          </SourceBar>
          {renderSourceState()}
          {showReader && !pastedBlocks && <ReaderNote>{copy.readerNote}</ReaderNote>}
        </SourcePane>

        <Form onSubmit={submit}>
          <TextField
            label={copy.quote}
            value={form.quote}
            onChange={(event) => updateForm({ quote: event.target.value })}
            inputRef={quoteRef}
            multiline
            minRows={6}
            fullWidth
            size="small"
          />
          <TextField
            label={copy.locator}
            placeholder={copy.locatorPlaceholder}
            value={form.locator}
            onChange={(event) => updateForm({ locator: event.target.value, locatorDetected: false })}
            helperText={form.locatorDetected ? copy.locatorDetected : undefined}
            FormHelperTextProps={{ sx: { color: '#065F46', mx: 0 } }}
            fullWidth
            size="small"
          />
          <TextField
            label={copy.note}
            placeholder={copy.notePlaceholder}
            value={form.note}
            onChange={(event) => updateForm({ note: event.target.value })}
            multiline
            minRows={3}
            fullWidth
            size="small"
          />
          {!pasting && (
            <>
              <Button size="small" startIcon={<PasteIcon sx={{ fontSize: 16 }} />} sx={LINK_BUTTON_SX} onClick={startPasting}>
                {copy.pasteManually}
              </Button>
              <Hint>{copy.pasteHint}</Hint>
            </>
          )}
          <FormActions>
            <Button sx={CANCEL_SX} onClick={onClose}>
              {copy.cancel}
            </Button>
            <Button type="submit" variant="contained" sx={PRIMARY_SX} disabled={!canSubmit}>
              {copy.addExcerpt}
            </Button>
          </FormActions>
        </Form>
      </Body>
    </Dialog>
  );
}

export default ReferenceExcerptDialog;
