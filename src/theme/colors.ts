/**
 * Every colour value of the app. Screens never write one themselves: they
 * read a role through useAppTheme(). The grounds are pure white and pure black
 * with grey lines and text; colour is left to the logo's tones and to icons.
 */
export const lightColors = {
  primary: '#1F1F1F',
  onPrimary: '#FFFFFF',
  error: '#BA1A1A',
  onError: '#FFFFFF',
  background: '#FFFFFF',
  onBackground: '#1F1F1F',
  surface: '#FFFFFF',
  onSurface: '#1F1F1F',
  onSurfaceVariant: '#5E5E5E',
  outline: '#C4C7C5',
  outlineVariant: '#C4C7C5',
  inverseSurface: '#1F1F1F',
  inverseOnSurface: '#FFFFFF',
  inversePrimary: '#FFFFFF',
  /** As splash_background in Android's colors.xml. */
  splash: '#FFFFFF',
  /** On the splash ground only the logos have a colour; the rest is a plain grey. */
  onSplash: '#1F1F1F',
  onSplashMuted: '#5E5E5E',
  splashLine: '#DEDEDE',
  splashField: '#C4C7C5',
  /** Cards stand out a little: by a shade of the ground and, on white, a faint shadow. */
  card: '#F8F8F8',
  /** Raised buttons and chips, also on a card. */
  raised: '#F2F2F2',
  /** The circle behind a coloured icon. */
  iconGround: '#EDEDED',
  /** The one button of a page. */
  main: '#F2F2F2',
  /** The button inside the strong card. */
  soft: '#EDEDED',
  /** An amount that came in. */
  incoming: '#078743',
  /** Behind the icon of the tab on screen. */
  tabOn: '#CFF5DE',
  /** Beside the open side menu; on a black page only a deeper one shows. */
  menuScrim: '#00000066',
};
export const darkColors: typeof lightColors = {
  primary: '#FFFFFF',
  onPrimary: '#000000',
  error: '#FFB4AB',
  onError: '#690005',
  background: '#000000',
  onBackground: '#FFFFFF',
  surface: '#161616',
  onSurface: '#FFFFFF',
  onSurfaceVariant: '#B8B8B8',
  outline: '#5E5E5E',
  outlineVariant: '#5E5E5E',
  inverseSurface: '#FFFFFF',
  inverseOnSurface: '#000000',
  inversePrimary: '#000000',
  splash: '#000000',
  onSplash: '#FFFFFF',
  onSplashMuted: '#B8B8B8',
  splashLine: '#2E2E2E',
  splashField: '#5E5E5E',
  card: '#161616',
  raised: '#262626',
  iconGround: '#262626',
  main: '#FFFFFF',
  soft: '#3A3A3A',
  incoming: '#4FD68A',
  tabOn: '#A9F1C6',
  menuScrim: '#000000A6',
};

/** The faint shadow; on black there is nothing of it to see. */
export const shade = { elevation: 1, shadowColor: '#00000038' };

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
