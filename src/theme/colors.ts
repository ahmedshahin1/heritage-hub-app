/**
 * colors.ts
 * ----------------------------------------------------------------------------
 * Centralizes the hex values that were previously duplicated as inline
 * literals across SearchBar, CategoryPill, MonumentCard, HeaderMenu,
 * FilterChip, BottomTabNavigator, etc. Pulled directly from the existing UI —
 * no visual change, just one place to edit instead of a dozen.
 */
export const colors = {
  background: '#F2E8DD',
  surface: '#FFFFFF',
  surfaceAlt: '#FDF6EC',
  surfaceMuted: '#F2F2F7',

  textPrimary: '#1A1A1A',
  textHeading: '#4A3728',
  textMuted: '#8E8E93',
  textOnDark: '#FFFFFF',

  primary: '#8B6914',
  primaryMuted: '#E0C385',
  primaryTint: '#FFF0D6',
  primaryBorder: '#E8D5B5',
  primaryDividerSoft: '#F0E2C8',
  primarySoftLabel: '#B8A080',

  rating: '#FF9500',
  ratingBg: '#FFF4E5',
  favorite: '#FF3B30',
  destructive: '#D32F2F',

  border: '#F0F0F0',
  overlay: 'rgba(30, 18, 8, 0.45)',
  divider: '#E8D5B5',

  // Egyptian-heritage premium accent palette — category / filter pill states.
  categoryBg: '#FFFFFF',
  categoryBorder: '#E8D5B5',
  categoryText: '#6B5840',
  categorySelectedBg: '#C9A227', // papyrus gold
  categorySelectedBorder: '#8B6914', // deep gold (existing primary)
  categorySelectedText: '#2B1B0E', // near-black brown for contrast on gold
  categoryPressedBg: '#B8941E', // darker gold, press feedback

  headerOverlayTop: 'rgba(20, 12, 6, 0.10)',
  headerOverlayBottom: 'rgba(20, 12, 6, 0.58)',
} as const;

export type ColorToken = keyof typeof colors;
