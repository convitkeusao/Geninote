/**
 * Every colour value of the app. Screens never write one themselves: they
 * read a role through useAppTheme(). The grounds are pure white and pure black;
 * layers differ by their ground or a thin line, never by a shadow.
 */
export const lightColors = {
  /** The logo's green, dark enough to read: the main button and what is chosen. */
  primary: '#256A47',
  onPrimary: '#FFFFFF',
  error: '#B3261E',
  onError: '#FFFFFF',
  /** Dialogs, sheets and the side menu. */
  surface: '#FFFFFF',
  onSurface: '#1F1F1F',
  onSurfaceVariant: '#444746',
  /** A button that cannot be pressed now, and the words on it. */
  disabled: '#1C1B1F1F',
  onDisabled: '#1C1B1F61',
  /** Around fields, chips and buttons without a ground. */
  outline: '#C4C7C5',
  inverseSurface: '#1F1F1F',
  inverseOnSurface: '#FFFFFF',
  inversePrimary: '#FFFFFF',
  /** The page, as splash_background in Android's colors.xml. */
  splash: '#FFFFFF',
  onSplash: '#1F1F1F',
  onSplashMuted: '#444746',
  /** The empty part of a bar. */
  track: '#DDE1E6',
  /** Behind selected words. */
  selection: '#C4C7C5',
  /** Cards and the navigation bar. */
  card: '#F0F4F9',
  /** The circle behind an icon. */
  iconGround: '#E1E3E6',
  /** Beside the open side menu; on a black page only a deeper one shows. */
  menuScrim: '#00000066',
};
export const darkColors: typeof lightColors = {
  primary: '#A9F1C6',
  onPrimary: '#0B1F14',
  error: '#F2B8B5',
  onError: '#601410',
  surface: '#1E1E1E',
  onSurface: '#FFFFFF',
  onSurfaceVariant: '#C4C7C5',
  disabled: '#E6E1E51F',
  onDisabled: '#E6E1E561',
  outline: '#5E5E5E',
  inverseSurface: '#FFFFFF',
  inverseOnSurface: '#000000',
  inversePrimary: '#000000',
  splash: '#000000',
  onSplash: '#FFFFFF',
  onSplashMuted: '#C4C7C5',
  track: '#333333',
  selection: '#5E5E5E',
  card: '#161616',
  iconGround: '#2A2A2A',
  menuScrim: '#000000A6',
};

/** Black at 32%, behind dialogs and sheets in both themes. */
export const scrim = '#00000052';

/** Google sets the colours of its button and logo; they must not change. */
export const google = {
  blue: '#4285F4',
  green: '#34A853',
  yellow: '#FBBC05',
  red: '#EA4335',
  ground: '#FFFFFF',
  line: '#747775',
  text: '#1F1F1F',
};

/** The + button and what it opens, in the colours of Drive's, the same in both themes. */
export const recordButton = {
  fill: '#A9F1C6',
  ink: '#0B1F14',
  close: '#256A47',
  closeInk: '#FFFFFF',
};

/** Icons of the message bar, which is dark on the light theme and white on the dark one. */
export const toast = {
  success: { light: '#4FD68A', dark: '#078743' },
  error: { light: '#FFA66B', dark: '#D9501A' },
};

/** The three bands of the app's logo, each from its start to its end. */
export const logo = {
  left: ['#2F84FF', '#2F84FF', '#A9A6FF'],
  fold: ['#FFC400', '#FFD00F', '#FFE01F'],
  right: ['#0ABF5B', '#0ABF5B', '#7CC8FF'],
};

/** The app's hues, for charts, bars and the chosen tile; "ink" is readable on them. */
const on = (fill: string, ink = google.text) => ({ fill, ink });
export const tones = {
  blue: on(logo.left[0], google.ground),
  lavender: on(logo.left[2]),
  yellow: on(logo.fold[0]),
  green: on(logo.right[0]),
  // Beside the logo's, so that no two parts of a chart look alike.
  coral: on('#FF8A65'),
  sky: on('#7CC8FF'),
  teal: on('#45D0C0'),
  violet: on('#7C5CFF', google.ground),
  pink: on('#FF9EBB'),
  sand: on('#DDB892'),
};

/** Saved with each wallet, so these are data: changing them changes records. */
export const walletColors = {
  cash: '#007B63',
  online: '#2E5FA3',
  debt: '#A8442F',
  lent: '#1F7A4D',
};
