import { Platform, type TextStyle, type ViewStyle } from 'react-native';

/** Brand fills/decorations. Use semantic text/on-color tokens for labels. */
export const PALETTE = {
  pink: '#E96399', pinkDark: '#B63870', pinkLight: '#FFD9E6',
  purple: '#7C6DE8', purpleLight: '#EEEAFE',
  blue: '#65C8EE', blueLight: '#E9F7FE',
  green: '#88D5AD', greenLight: '#EAF9EF',
  yellow: '#FFE29A', yellowLight: '#FFF3D1',
  red: '#F4A1AE', redLight: '#FFF0F0',
  white: '#FFFFFF', ink: '#49343D',
} as const;

export const COLORS = {
  primary: PALETTE.pink,
  primaryDark: PALETTE.pinkDark,
  primaryLight: PALETTE.pinkLight,
  secondary: PALETTE.purple,
  secondaryLight: PALETTE.purpleLight,
  info: PALETTE.blue,
  infoLight: PALETTE.blueLight,
  success: PALETTE.green,
  successLight: PALETTE.greenLight,
  warning: PALETTE.yellow,
  warningLight: PALETTE.yellowLight,
  danger: PALETTE.red,
  dangerLight: PALETTE.redLight,

  background: '#FFF4F8',
  surface: PALETTE.white,
  surfaceMuted: '#FFF9FB',
  surfaceSelected: '#FFF0F4',
  surfaceDisabled: '#F3E9EE',
  progressTrack: '#F2E5EB',

  text: PALETTE.ink,
  textHeading: '#563342',
  textSecondary: '#765D69',
  textMuted: '#765D69',
  textPlaceholder: '#765D69',
  textBrand: '#A32C60',
  textInverse: PALETTE.white,
  secondaryText: '#5142A8',
  infoText: '#205A75',
  successText: '#236C45',
  warningText: '#826000',
  dangerText: '#B33442',

  // Each on-color/fill pair has >= 4.5:1 contrast.
  onPrimary: '#3B192C',
  onSecondary: '#100A25',
  onInfo: '#153747',
  onSuccess: '#193D2A',
  onWarning: '#4D3900',
  onDanger: '#531C29',

  border: '#E7C4D2',
  borderStrong: '#987582',
  borderFocus: '#5142A8',
  borderSuccess: '#38815A',
  borderDanger: '#B33442',
  disabledBackground: '#E8DBE2',
  disabledText: '#705762',
  disabledBorder: '#D8C6CF',
  focusBackground: '#EEEAFE',
  shadow: '#49343D',
  shadowSoft: 'rgba(73, 52, 61, 0.12)',
  shadowRaised: 'rgba(73, 52, 61, 0.18)',
  transparent: 'transparent',

  // Compatibility aliases for existing imports.
  white: PALETTE.white,
  cardBg: PALETTE.white,
  inputBackground: '#FFF9FB',
  borderDark: '#987582',
  textLight: '#765D69',
  yellow: PALETTE.yellow,
  accentPink: PALETTE.pink,
} as const;

/** Logical units: dp on mobile, CSS px on web. */
export const SPACING = {
  none: 0, xxs: 2, xs: 4, sm: 8, md: 12, lg: 16,
  xl: 20, xxl: 24, xxxl: 32, huge: 40, section: 48,
} as const;

export const BORDER_RADIUS = {
  none: 0, xs: 8, sm: 12, md: 16, lg: 20, xl: 24, pill: 999,
} as const;

export const FONT_SIZES = {
  caption: 12, label: 14, body: 16, bodyLarge: 18, title: 20, heading: 24, display: 32,
} as const;

export const FONT_WEIGHTS = {
  regular: '400', medium: '500', semibold: '600', bold: '700', extraBold: '800',
} as const satisfies Record<string, TextStyle['fontWeight']>;

// Use system fonts (Vietnamese supported); keep allowFontScaling enabled.
export const TYPOGRAPHY = {
  display: { fontSize: FONT_SIZES.display, lineHeight: 44, fontWeight: FONT_WEIGHTS.extraBold },
  heading: { fontSize: FONT_SIZES.heading, lineHeight: 34, fontWeight: FONT_WEIGHTS.bold },
  title: { fontSize: FONT_SIZES.title, lineHeight: 28, fontWeight: FONT_WEIGHTS.bold },
  bodyLarge: { fontSize: FONT_SIZES.bodyLarge, lineHeight: 28, fontWeight: FONT_WEIGHTS.regular },
  body: { fontSize: FONT_SIZES.body, lineHeight: 24, fontWeight: FONT_WEIGHTS.regular },
  label: { fontSize: FONT_SIZES.label, lineHeight: 22, fontWeight: FONT_WEIGHTS.semibold },
  caption: { fontSize: FONT_SIZES.caption, lineHeight: 18, fontWeight: FONT_WEIGHTS.regular },
  button: { fontSize: FONT_SIZES.body, lineHeight: 24, fontWeight: FONT_WEIGHTS.bold },
} as const satisfies Record<string, TextStyle>;

export const BORDERS = { thin: 1, control: 1.5, focus: 2 } as const;

export const TOUCH_TARGETS = {
  minimum: 44,
  comfortable: 48,
  large: 56,
  // Expands a 40dp icon wrapper to 48dp without changing the layout.
  iconHitSlop: { top: 4, bottom: 4, left: 4, right: 4 },
} as const;

export const CONTROL_STYLES = {
  button: { minHeight: TOUCH_TARGETS.comfortable, minWidth: TOUCH_TARGETS.comfortable, justifyContent: 'center', alignItems: 'center' },
  iconButton: { width: TOUCH_TARGETS.comfortable, height: TOUCH_TARGETS.comfortable, justifyContent: 'center', alignItems: 'center' },
  input: { minHeight: TOUCH_TARGETS.comfortable, borderWidth: BORDERS.control, borderColor: COLORS.borderStrong },
  focus: { borderWidth: BORDERS.focus, borderColor: COLORS.borderFocus },
  disabled: { backgroundColor: COLORS.disabledBackground, borderColor: COLORS.disabledBorder },
} as const satisfies Record<string, ViewStyle>;

/** Web: CSS boxShadow. Android: elevation. iOS: native shadows. */
export const SHADOWS = {
  none: Platform.select<ViewStyle>({
    web: { boxShadow: 'none' }, android: { elevation: 0 },
    default: { shadowOpacity: 0, shadowRadius: 0 },
  })!,
  sm: Platform.select<ViewStyle>({
    web: { boxShadow: `0px 2px 6px ${COLORS.shadowSoft}` },
    android: { elevation: 2, shadowColor: COLORS.shadow },
    default: { shadowColor: COLORS.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.12, shadowRadius: 3 },
  })!,
  md: Platform.select<ViewStyle>({
    web: { boxShadow: `0px 4px 12px ${COLORS.shadowSoft}` },
    android: { elevation: 4, shadowColor: COLORS.shadow },
    default: { shadowColor: COLORS.shadow, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 6 },
  })!,
  lg: Platform.select<ViewStyle>({
    web: { boxShadow: `0px 8px 24px ${COLORS.shadowRaised}` },
    android: { elevation: 8, shadowColor: COLORS.shadow },
    default: { shadowColor: COLORS.shadow, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.18, shadowRadius: 12 },
  })!,
} satisfies Record<string, ViewStyle>;

// Legacy exports retained for compatibility.
export const SIZES = { small: SPACING.sm, medium: SPACING.lg, large: SPACING.xxl, xlarge: SPACING.xxxl } as const;
export const FONTS = { regular: 'normal', bold: 'bold' } as const;

export const ACCENT_THEMES = {
  blue: {
    solid: '#1D63EC',
    onSolid: '#FFFFFF',
    cardBg: '#F4F8FF',
    border: '#C7DCFF',
    badgeBg: '#E4EEFF',
    text: '#164BB8',
  },
  green: {
    solid: '#0E9F58',
    onSolid: '#FFFFFF',
    cardBg: '#F2FCF7',
    border: '#B9F0D3',
    badgeBg: '#DFF9EC',
    text: '#0A7A43',
  },
  red: {
    solid: '#E11D48',
    onSolid: '#FFFFFF',
    cardBg: '#FFF4F6',
    border: '#FECDD6',
    badgeBg: '#FFE4EA',
    text: '#B81438',
  },
  purple: {
    solid: '#6D28D9',
    onSolid: '#FFFFFF',
    cardBg: '#F7F4FF',
    border: '#DDD1FE',
    badgeBg: '#EDE5FF',
    text: '#541DB0',
  },
  orange: {
    solid: '#D95300',
    onSolid: '#FFFFFF',
    cardBg: '#FFF8F2',
    border: '#FED7BA',
    badgeBg: '#FFECD9',
    text: '#A83F00',
  },
  pink: {
    solid: '#DB2777',
    onSolid: '#FFFFFF',
    cardBg: '#FFF4FA',
    border: '#FBCFE8',
    badgeBg: '#FCE7F3',
    text: '#B01D5E',
  },
} as const;

export type AccentColorKey = keyof typeof ACCENT_THEMES;

export const THEME = {
  colors: COLORS, typography: TYPOGRAPHY, spacing: SPACING,
  borderRadius: BORDER_RADIUS, shadows: SHADOWS, borders: BORDERS,
  touchTargets: TOUCH_TARGETS, controls: CONTROL_STYLES,
  accents: ACCENT_THEMES,
} as const;
