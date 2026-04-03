export const COLORS = {
  // Background layers
  bg: '#0a0a0f',
  bgSecondary: '#0f0f1a',
  bgCard: 'rgba(255,255,255,0.05)',
  bgCardBorder: 'rgba(255,255,255,0.12)',

  // Accent
  primary: '#e91e8c',
  primaryLight: '#ff4db2',
  primaryDark: '#c2185b',
  primaryGlow: 'rgba(233,30,140,0.25)',

  // Status
  success: '#00e5a0',
  successGlow: 'rgba(0,229,160,0.22)',
  danger: '#ff3b56',
  dangerGlow: 'rgba(255,59,86,0.25)',
  warning: '#ff9800',

  // Text
  textPrimary: '#ffffff',
  textSecondary: 'rgba(255,255,255,0.65)',
  textMuted: 'rgba(255,255,255,0.35)',
  /** Alias for textPrimary (used by some screens) */
  text: '#ffffff',

  // Gradient stops
  gradientA: '#1a003d',
  gradientB: '#0a0a0f',

  // Glassmorphism
  glass: 'rgba(255,255,255,0.06)',
  glassStrong: 'rgba(255,255,255,0.10)',
  glassBorder: 'rgba(255,255,255,0.15)',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const RADIUS = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  full: 999,
};

export const FONTS = {
  regular: 'System',
  medium: 'System',
  bold: 'System',
};

export const SHADOWS = {
  primary: {
    shadowColor: '#e91e8c',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
    elevation: 12,
  },
};
