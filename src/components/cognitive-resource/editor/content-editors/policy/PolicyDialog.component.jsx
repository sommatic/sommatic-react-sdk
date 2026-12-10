import React from 'react';
import styled from 'styled-components';
import { Dialog, IconButton } from '@mui/material';
import { CloseOutlined as CloseIcon } from '@mui/icons-material';

const Header = styled.header.attrs({ className: 'd-flex align-items-center' })`
  gap: 10px;
  padding: 16px 20px;
  border-bottom: 1px solid var(--sommatic-border, #e4e8ef);
`;

const HeaderText = styled.div`
  flex: 1;
  min-width: 0;
`;

const Title = styled.h3`
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--sommatic-text-primary, #1f2937);
`;

const Subtitle = styled.span`
  display: block;
  font-size: 12px;
  color: var(--sommatic-text-secondary, #4b5563);
`;

const Body = styled.div.attrs({ className: 'd-flex flex-column' })`
  flex: 1;
  min-height: 0;
  overflow: auto;
  gap: 20px;
  padding: 16px 20px;
`;

const Footer = styled.footer.attrs({ className: 'd-flex align-items-center justify-content-between flex-wrap' })`
  gap: 8px;
  padding: 14px 20px;
  border-top: 1px solid var(--sommatic-border, #e4e8ef);
`;

// The centered popup every policy setting opens in: a title, a scrolling body and, when given, a footer.
function PolicyDialog({ open, onClose, title, subtitle, closeLabel, width = 640, footer, children }) {
  const titleId = `policy-dialog-${String(title).replace(/\W+/g, '-').toLowerCase()}`;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby={titleId}
      fullWidth
      maxWidth={false}
      PaperProps={{ sx: { width, maxWidth: 'calc(100% - 32px)', maxHeight: 'calc(100% - 96px)', borderRadius: '14px' } }}
    >
      <Header>
        <HeaderText>
          <Title id={titleId}>{title}</Title>
          {subtitle && <Subtitle>{subtitle}</Subtitle>}
        </HeaderText>
        <IconButton size="small" aria-label={closeLabel} onClick={onClose}>
          <CloseIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </Header>
      <Body>{children}</Body>
      {footer && <Footer>{footer}</Footer>}
    </Dialog>
  );
}

export default PolicyDialog;
