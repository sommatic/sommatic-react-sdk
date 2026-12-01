import React, { useState } from 'react';
import {
  Box,
  Button,
  FormControlLabel,
  Radio,
  RadioGroup,
  TextField,
  Typography,
} from '@mui/material';
import { THEME_COLORS as T } from '../theme.js';
import { useSommaticLabels } from '../../../../../i18n/SommaticLocale.context.jsx';

export default function SingleSelectPanel({ hitl, onSubmit, isSubmitting, canSubmit = true }) {
  const { labels } = useSommaticLabels('tasks');
  const copy = labels.detail.hitl;
  const options = hitl?.options || [];
  const [selected, setSelected] = useState(options[0]?.id || '');
  const [comment, setComment] = useState('');

  const title = hitl?.title || copy.singleSelectTitle;
  const description = hitl?.description || '';

  const handleSubmit = (decision) => {
    const selectedOption = options.find((o) => o.id === selected);
    onSubmit({
      decision,
      approval_type: hitl?.approval_type,
      selected: selectedOption ? [selectedOption] : [],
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

      <Box
        sx={{
          background: T.surfaceGray,
          border: `1px solid ${T.border}`,
          borderRadius: '8px',
          padding: '8px 14px',
        }}
      >
        <RadioGroup value={selected} onChange={(e) => setSelected(e.target.value)}>
          {options.map((option) => (
            <FormControlLabel
              key={option.id}
              value={option.id}
              disabled={isSubmitting}
              control={<Radio size="small" />}
              label={
                <Box>
                  <Typography sx={{ fontSize: '0.82rem', fontWeight: 500, color: T.textPrimary }}>
                    {option.title || option.name}
                  </Typography>
                  {option.description && (
                    <Typography sx={{ fontSize: '0.75rem', color: T.textSecondary }}>
                      {option.description}
                    </Typography>
                  )}
                </Box>
              }
              sx={{ alignItems: 'flex-start', mb: 0.5, '& .MuiRadio-root': { pt: 0.5 } }}
            />
          ))}
        </RadioGroup>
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
          {copy.cancel}
        </Button>
        <Button
          variant="contained"
          size="small"
          disabled={isSubmitting || !selected || !canSubmit}
          onClick={() => handleSubmit('approved')}
          sx={{
            backgroundColor: T.successDark,
            textTransform: 'none',
            fontWeight: 500,
            boxShadow: 'none',
            '&:hover': { backgroundColor: T.success, boxShadow: 'none' },
          }}
        >
          {copy.confirm}
        </Button>
      </Box>
    </Box>
  );
}
