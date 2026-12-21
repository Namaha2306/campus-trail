// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

/**
 * One place for the app's colours, spacing and text styles, like the
 * `data/theme.js` file in the Week 9 Recipe App. Every screen imports from
 * here so the design stays consistent (rubric 2.1).
 */

export const colors = {
  primary: '#4B2C83', // deep purple: headers, main buttons
  primaryLight: '#EEE8F7', // soft purple: cards, selected rows
  accent: '#F2A900', // gold: the "next stop" and highlights
  success: '#1E8A4C', // green: completed stops
  successLight: '#E6F5EC',
  danger: '#C0392B', // red: errors and delete
  dangerLight: '#FDECEA',
  warning: '#B26A00',
  warningLight: '#FFF4E0',
  locked: '#8A8F98', // grey: stops not reached yet
  text: '#1D2433',
  textMuted: '#5A6787',
  border: '#DDE3EE',
  background: '#F7F8FB',
  white: '#FFFFFF',
};

export const sizes = {
  padding: 16,
  radius: 12,
  small: 13,
  body: 15,
  large: 17,
  title: 22,
};

export const fonts = {
  title: { fontSize: sizes.title, fontWeight: '700', color: colors.text },
  heading: { fontSize: sizes.large, fontWeight: '700', color: colors.text },
  body: { fontSize: sizes.body, color: colors.text, lineHeight: 22 },
  muted: { fontSize: sizes.small, color: colors.textMuted, lineHeight: 18 },
};

/** Colour used for each stop status on the map and in lists. */
export const statusColors = {
  done: colors.success,
  next: colors.accent,
  locked: colors.locked,
};
