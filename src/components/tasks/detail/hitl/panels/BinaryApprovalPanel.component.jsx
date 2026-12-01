import React, { useState } from 'react';
import { Box, Button, TextField, Typography } from '@mui/material';
import { THEME_COLORS as T } from '../theme.js';
import { useSommaticLabels } from '../../../../../i18n/SommaticLocale.context.jsx';

export default function BinaryApprovalPanel({ hitl, onSubmit, isSubmitting, canSubmit = true }) {
  const { labels } = useSommaticLabels('tasks');
  const copy = labels.detail.hitl;
  const [comment, setComment] = useState('');

  const title = hitl?.title || copy.binaryTitle;
  const description = hitl?.description || '';

  const handleSubmit = (decision) => {
    onSubmit({
      decision,
      approval_type: hitl?.approval_type,
      comment: comment.trim() || undefined,
    });
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box>
        <Typography sx={{ fontSize: '0.9rem', fontWeight: 600, color: T.textPrimary }}>
          {title}
        </Typography>
        {description && (
          <Typography sx={{ fontSize: '0.82rem', color: T.textSecondary, mt: 0.5 }}>
            {description}
          </Typography>
        )}
      </Box>

      <TextField
        fullWidth
        multiline
        rows={2}
        size="small"
        label={copy.commentOptional}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        disabled={isSubmitting}
        sx={{ '& .MuiInputBase-input': { fontSize: '0.82rem' } }}
      />

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          gap: 1,
          position: 'sticky',
          bottom: 0,
          zIndex: 2,
          mx: -2,
          px: 2,
          py: 1.5,
          mt: 1,
          backgroundColor: T.surface,
          borderTop: `1px solid ${T.border}`,
          borderBottomLeftRadius: '10px',
          borderBottomRightRadius: '10px',
        }}
      >
        {!canSubmit && (
          <Typography sx={{ fontSize: '0.72rem', color: T.textSecondary }}>
            {copy.fillRequiredOutputs}
          </Typography>
        )}
        <Button
          variant="outlined"
          size="small"
          disabled={isSubmitting || !canSubmit}
          onClick={() => handleSubmit('rejected')}
          sx={{
            color: T.errorDark,
            borderColor: T.errorDark,
            textTransform: 'none',
            fontWeight: 500,
            '&:hover': { borderColor: T.errorDark, backgroundColor: 'rgba(159,18,57,0.04)' },
          }}
        >
          {copy.reject}
        </Button>
        <Button
          variant="contained"
          size="small"
          disabled={isSubmitting || !canSubmit}
          onClick={() => handleSubmit('approved')}
          sx={{
            backgroundColor: T.successDark,
            textTransform: 'none',
            fontWeight: 500,
            boxShadow: 'none',
            '&:hover': { backgroundColor: T.success, boxShadow: 'none' },
          }}
        >
          {copy.approve}
        </Button>
      </Box>
    </Box>
  );
}
