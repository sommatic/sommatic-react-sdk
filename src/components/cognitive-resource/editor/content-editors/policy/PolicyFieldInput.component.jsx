import React from 'react';
import { Autocomplete, Chip, MenuItem, TextField } from '@mui/material';

const asList = (value) => {
  if (Array.isArray(value)) {
    return value.map(String).filter(Boolean);
  }
  return value ? [String(value)] : [];
};

// The white ground goes on the input only, so a helper text under it sits on the panel's own tint.
const fieldSx = { '& .MuiInputBase-root': { bgcolor: 'var(--sommatic-bg-surface, #ffffff)' } };

// One custom field of a rule, rendered by its type: text, select, list, reference or date. A select with `emptyLabel`
// names what an empty choice means instead of a bare dash; `helperText` goes under the field.
function PolicyFieldInput({ field, value, onChange, copy, emptyLabel, helperText }) {
  if (field.type === 'select') {
    const options = field.options.includes(value) || !value ? field.options : [...field.options, value];
    return (
      <TextField
        select
        size="small"
        fullWidth
        label={field.label}
        value={value || ''}
        onChange={(event) => onChange(event.target.value)}
        helperText={helperText}
        SelectProps={emptyLabel ? { displayEmpty: true } : undefined}
        InputLabelProps={emptyLabel ? { shrink: true } : undefined}
        FormHelperTextProps={{ sx: { ml: 0 } }}
        sx={fieldSx}
      >
        <MenuItem value="">{emptyLabel || <em>—</em>}</MenuItem>
        {options.map((option) => (
          <MenuItem key={option} value={option}>
            {option}
          </MenuItem>
        ))}
      </TextField>
    );
  }

  if (field.type === 'list') {
    return (
      <Autocomplete
        multiple
        freeSolo
        autoSelect
        options={[]}
        value={asList(value)}
        onChange={(event, next) => onChange(next.map((entry) => String(entry).trim()).filter(Boolean))}
        renderTags={(entries, getTagProps) =>
          entries.map((entry, index) => {
            const { key, ...tagProps } = getTagProps({ index });
            return <Chip key={key} size="small" label={entry} {...tagProps} />;
          })
        }
        renderInput={(params) => (
          <TextField {...params} size="small" label={field.label} placeholder={copy.listPlaceholder} sx={fieldSx} />
        )}
      />
    );
  }

  if (field.type === 'date') {
    return (
      <TextField
        type="date"
        size="small"
        fullWidth
        label={field.label}
        value={value || ''}
        onChange={(event) => onChange(event.target.value)}
        InputLabelProps={{ shrink: true }}
        sx={fieldSx}
      />
    );
  }

  return (
    <TextField
      size="small"
      fullWidth
      label={field.label}
      value={value || ''}
      placeholder={field.type === 'reference' ? copy.referencePlaceholder : undefined}
      onChange={(event) => onChange(event.target.value)}
      sx={fieldSx}
    />
  );
}

export default PolicyFieldInput;
