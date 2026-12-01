import React, { useState, useMemo } from 'react';
import { Box, Button, TextField, Typography } from '@mui/material';
import { THEME_COLORS as T } from '../theme.js';
import { useSommaticLabels } from '../../../../../i18n/SommaticLocale.context.jsx';

export default function ReviewEditRejectPanel({ hitl, onSubmit, isSubmitting, canSubmit = true }) {
  const { labels } = useSommaticLabels('tasks');
  const copy = labels.detail.hitl;
  const content = hitl?.content || {};
  const editable = content.editable !== false;

  const originalBody = useMemo(() => {
    if (content.text) return content.text;
    if (content.markdown) return content.markdown;
    if (content.json) return JSON.stringify(content.json, null, 2);
    return '';
  }, [content]);

  const [body, setBody] = useState(originalBody);
  const [comment, setComment] = useState('');

  const title = hitl?.title || copy.reviewTitle;
  const description = hitl?.description || copy.reviewDescription;
  const hasEdits = body !== originalBody;

  const handleSubmit = (decision) => {
    const payload = {
      decision,
      approval_type: hitl?.approval_type,
      comment: comment.trim() || undefined,
    };

    if (decision === 'edited') {
      payload.edited_content = { ...content, text: body };
    }

    onSubmit(payload);
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box>
        <Typography sx={{ fontSize: '0.9rem', fontWeight: 600, color: T.textPrimary }}>
          {title}
        </Typography>
        <Typography sx={{ fontSize: '0.82rem', color: T.textSecondary, mt: 0.5 }}>
          {description}
        </Typography>
      </Box>

      {originalBody ? (
        <TextField
          fullWidth
          multiline
          minRows={4}
          maxRows={12}
          size="small"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          disabled={isSubmitting || !editable}
          sx={{
            '& .MuiInputBase-input': {
              fontSize: '0.82rem',
              fontFamily: 'monospace',
              lineHeight: 1.6,
            },
          }}
        />
      ) : (
        <Typography sx={{ fontSize: '0.82rem', color: T.textSecondary, fontStyle: 'italic' }}>
          {copy.noContent}
        </Typography>
      )}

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
          flexWrap: 'wrap',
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
        {editable && hasEdits && (
          <Button
            variant="outlined"
            size="small"
            disabled={isSubmitting || !canSubmit}
            onClick={() => handleSubmit('edited')}
            sx={{
              color: T.brandPrimary,
              borderColor: T.brandPrimary,
              textTransform: 'none',
              fontWeight: 500,
              '&:hover': {
                borderColor: T.brandPrimaryDark,
                backgroundColor: 'rgba(58,46,79,0.04)',
              },
            }}
          >
            {copy.submitEdits}
          </Button>
        )}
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
          {copy.approveOriginal}
        </Button>
      </Box>
    </Box>
  );
}
