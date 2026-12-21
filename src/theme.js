// theme.js — colours, sizes and spacing shared by every screen.
// Every text/background pair below is checked against WCAG AA:
// normal text at least 4.5:1, borders and icons at least 3:1.

export const colors = {
  // Surfaces
  background: '#FFFFFF',
  card: '#F3F8E6', // light green tint for cards
  cardBorder: '#E2EBCB', // soft edge around tinted cards (decoration)
  surfaceMuted: '#F4F5F1', // grey panels, empty tracks

  // Text
  text: '#1A1F14', // near-black (16.8:1 on white)
  textMuted: '#555D4B', // grey (6.7:1 on white, 6.2:1 on card)

  // Lines
  border: '#E3E7DC', // dividers between rows (decoration)
  borderStrong: '#7F8873', // inputs, outline buttons, chips (3.6:1 on white)

  // Brand
  primary: '#4D6B12', // buttons, links, active states (6.3:1 on white)
  primaryPressed: '#3C540D',
  primarySoft: '#E5EFC9', // active tab pill, selected rows (primary text 5.3:1)
  onPrimary: '#FFFFFF',
  brand: '#6F9422', // decoration only — never as text on white
  lime: '#D5EF59', // decoration only — never as text on white

  // Errors and destructive actions
  danger: '#B91C1C', // 6.5:1 on white
  dangerSoft: '#FEE2E2',
  dangerText: '#991B1B', // 6.8:1 on dangerSoft
};

// Safe-to-Spend status. Each has its own icon, so it is never colour-only.
export const status = {
  onTrack: { text: '#3F5A0E', background: '#E8F3D2', fill: '#4D6B12', icon: 'checkmark-circle' },
  runningLow: { text: '#92400E', background: '#FEF3C7', fill: '#B45309', icon: 'alert-circle' },
  overBudget: { text: '#991B1B', background: '#FEE2E2', fill: '#B91C1C', icon: 'close-circle' },
  // Before the first income of the day: a neutral hint, not a warning
  noIncome: { text: '#555D4B', background: '#F4F5F1', fill: '#7F8873', icon: 'information-circle' },
};

// Work vs Personal (and income) tags. Each has its own icon.
// `chart` is the stronger colour used for chart segments (3:1+ on white).
export const kinds = {
  work: { text: '#1E3A8A', background: '#DBEAFE', chart: '#1D4ED8', icon: 'briefcase' },
  personal: { text: '#9A3412', background: '#FFEDD5', chart: '#EA580C', icon: 'person' },
  income: { text: '#3F5A0E', background: '#E8F3D2', chart: '#4D6B12', icon: 'arrow-down-circle' },
  bills: { text: '#134E4A', background: '#CCFBF1', chart: '#0D9488', icon: 'receipt' },
};
// Work, Personal and Bills chart colours together pass the colour-blind
// separation check (all pairs, on white and on the card tint).

// Neutral bar for comparisons that are not work/personal (e.g. all expenses)
export const chartNeutral = '#64748B';

// Font sizes. Nothing smaller than 12.
export const fontSizes = {
  xs: 12, // tags, small caps labels
  sm: 14, // helper text, captions
  md: 16, // body text, buttons
  lg: 18, // card titles
  xl: 22, // screen titles
  xxl: 28, // hero numbers on smaller cards
  display: 40, // the big Safe-to-Spend amount
  // Older names, kept so every screen reads the same scale
  small: 14,
  body: 16,
  title: 28,
};

export const fontWeights = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
};

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  screen: 20, // left/right padding of every screen
};

export const radius = {
  sm: 8,
  md: 12, // buttons, inputs
  lg: 16, // cards
  xl: 24,
  pill: 999,
};

// The smallest tap target (Apple and Android guidelines)
export const touch = { min: 44, button: 48 };

// Text styles shared by every screen, so titles and labels match
export const type = {
  screenTitle: { fontSize: fontSizes.xl, fontWeight: fontWeights.bold, color: colors.text },
  headerTitle: { fontSize: fontSizes.lg, fontWeight: fontWeights.semibold, color: colors.text },
  sectionTitle: { fontSize: fontSizes.md, fontWeight: fontWeights.bold, color: colors.text },
  caps: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.bold,
    color: colors.textMuted,
    letterSpacing: 0.6,
  },
  body: { fontSize: fontSizes.md, color: colors.text },
  muted: { fontSize: fontSizes.sm, color: colors.textMuted },
  link: { fontSize: fontSizes.sm, fontWeight: fontWeights.bold, color: colors.primary },
  error: { fontSize: fontSizes.sm, color: colors.danger },
};

// Shared building blocks, so every card and input looks the same
export const card = {
  backgroundColor: colors.card,
  borderRadius: radius.lg,
  borderWidth: 1,
  borderColor: colors.cardBorder,
  padding: spacing.lg,
};

export const input = {
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
  },
  text: { flex: 1, paddingVertical: spacing.md, fontSize: fontSizes.md, color: colors.text },
  error: { borderColor: colors.danger },
};

// Soft shadow for raised cards and the tab bar
export const shadow = {
  shadowColor: '#1A1F14',
  shadowOpacity: 0.06,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 2 },
  elevation: 2,
};
