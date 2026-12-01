// Mirror of bsh.sommatic.client.webapp/src/constants/theme.js.
// Kept aligned manually so the SDK approval gate components follow the same design tokens
// as the host webapp without taking a runtime dependency on it. Neutral tokens read the shell's `--ll-*` variables
// (light/dark mode) and fall back to the original light values.

export const THEME_COLORS = {
  brandPrimary: '#3A2E4F',
  brandPrimaryDark: '#2D243E',
  success: '#30BBB7',
  successDark: '#299E9C',
  error: '#FB7185',
  errorDark: '#9F1239',
  warning: '#F59E0B',
  warningDark: '#92400E',
  purple: '#8B5CF6',
  textPrimary: 'var(--sommatic-text-primary, #1F2937)',
  textSecondary: 'var(--sommatic-text-secondary, #6B7280)',
  textMuted: 'var(--sommatic-text-tertiary, #9CA3AF)',
  border: 'var(--sommatic-border, #E5E7EB)',
  surface: 'var(--sommatic-bg-surface, #FFFFFF)',
  surfaceGray: 'var(--sommatic-bg-muted, #F9FAFB)',
  surfaceSecondary: 'var(--sommatic-border, #E5E7EB)',
};
