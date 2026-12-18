// Renderable text of any stored value: imported or synced data may carry objects where a string is expected
// (a tag like `{ id, name }`), and React refuses to render a plain object.
export const textOf = (value, fallback = '') => {
  if (value === null || value === undefined) {
    return fallback;
  }

  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }

  if (Array.isArray(value)) {
    return value.map((item) => textOf(item)).filter(Boolean).join(', ') || fallback;
  }

  const named = value.title ?? value.name ?? value.label ?? value.value ?? value.key;
  if (named !== undefined && typeof named !== 'object') {
    return String(named);
  }

  return fallback;
};

// The person or team that owns the resource, by name when the creation record knows it.
export const ownerNameOf = (resource = {}) => {
  const governance = resource.governance || {};
  const ownerId = textOf(governance.owner_user_id);
  const creator = resource.created?.user || {};

  if (ownerId && creator.identity === ownerId && creator.display_name) {
    return creator.display_name;
  }

  return ownerId || textOf(governance.owner_team_id);
};

// Status colours follow the host theme tokens, so draft reads as a warning in light and dark mode.
const WARNING_TONE = {
  bg: 'color-mix(in srgb, var(--ll-color-warning, #F59E0B) 16%, transparent)',
  color: 'var(--ll-color-warning-dark, #92400E)',
};

export const STATUS_TONES = {
  draft: WARNING_TONE,
  pending: WARNING_TONE,
  active: { bg: '#CCFBF1', color: '#299E9C' },
  archived: { bg: 'var(--sommatic-bg-muted, #F3F4F6)', color: 'var(--sommatic-text-secondary, #6B7280)' },
  paused: { bg: '#FFE4E6', color: '#9F1239' },
  inactive: { bg: '#FFE4E6', color: '#9F1239' },
  deleted: { bg: '#FEF2F2', color: '#991B1B' },
};

export const statusNameOf = (status) => (typeof status === 'string' ? status : textOf(status?.name)).toLowerCase();

export const typeNameOf = (type) => (typeof type === 'string' ? type : textOf(type?.name));

// A short id that keeps a block addressable while it is reordered, linked from the outline and compared across
// versions. Stored with the content, so it survives saves.
export const blockId = (prefix = 'b') => `${prefix}_${Math.random().toString(36).slice(2, 10)}`;

// Gives every entry an id when it has none; entries that already have one keep it.
export const withBlockIds = (entries = [], prefix = 'b') =>
  entries.map((entry) => (entry && typeof entry === 'object' && !entry.id ? { ...entry, id: blockId(prefix) } : entry));

// The DOM id of a block in the content area: the outline scrolls to it.
export const blockAnchor = (id) => `kr-block-${id}`;

export const scrollToBlock = (id) => {
  const element = typeof document !== 'undefined' ? document.getElementById(blockAnchor(id)) : null;
  element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

// The person picker opens its list as wide as the field, which in a narrow column cuts the names. PersonField does not
// take popper props, so a ThemeProvider with this theme gives every autocomplete list inside a readable minimum width.
const PERSON_MENU_MIN_WIDTH = 260;
export const withReadablePersonMenu = (outerTheme) => ({
  ...outerTheme,
  components: {
    ...outerTheme.components,
    MuiAutocomplete: {
      ...outerTheme.components?.MuiAutocomplete,
      defaultProps: {
        ...outerTheme.components?.MuiAutocomplete?.defaultProps,
        slotProps: { popper: { placement: 'bottom-start', sx: { minWidth: PERSON_MENU_MIN_WIDTH } } },
      },
    },
  },
});
