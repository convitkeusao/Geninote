/**
 * Every colour value of the app. Screens never write one themselves: they
 * read a role through useAppTheme(). The roles are those of the team's Figma
 * file "App Thu Chi – Material 3", seed moss green #4C662B.
 */
export const lightColors = {
  primary: '#4C662B',
  onPrimary: '#FFFFFF',
  primaryContainer: '#CDEDA3',
  onPrimaryContainer: '#354E16',
  secondary: '#586249',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#DCE7C8',
  onSecondaryContainer: '#404A33',
  tertiary: '#386663',
  onTertiary: '#FFFFFF',
  tertiaryContainer: '#BCECE7',
  onTertiaryContainer: '#1F4E4B',
  error: '#BA1A1A',
  onError: '#FFFFFF',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#93000A',
  background: '#F9FAEF',
  onBackground: '#1A1C16',
  surface: '#F9FAEF',
  onSurface: '#1A1C16',
  surfaceVariant: '#E1E4D5',
  onSurfaceVariant: '#44483D',
  surfaceContainerLowest: '#FFFFFF',
  surfaceContainerLow: '#F3F4E9',
  surfaceContainer: '#EEEFE3',
  surfaceContainerHigh: '#E8E9DE',
  surfaceContainerHighest: '#E2E3D8',
  outline: '#75796C',
  outlineVariant: '#C5C8BA',
  inverseSurface: '#2F312A',
  inverseOnSurface: '#F1F2E6',
  inversePrimary: '#B1D18A',
  warning: '#7C5800',
  warningContainer: '#FFDEA6',
  onWarningContainer: '#5E4200',
};
export const darkColors: typeof lightColors = {
  primary: '#B1D18A',
  onPrimary: '#1F3701',
  primaryContainer: '#354E16',
  onPrimaryContainer: '#CDEDA3',
  secondary: '#BFCBAD',
  onSecondary: '#2A331E',
  secondaryContainer: '#404A33',
  onSecondaryContainer: '#DCE7C8',
  tertiary: '#A0D0CB',
  onTertiary: '#003735',
  tertiaryContainer: '#1F4E4B',
  onTertiaryContainer: '#BCECE7',
  error: '#FFB4AB',
  onError: '#690005',
  errorContainer: '#93000A',
  onErrorContainer: '#FFDAD6',
  background: '#12140E',
  onBackground: '#E2E3D8',
  surface: '#12140E',
  onSurface: '#E2E3D8',
  surfaceVariant: '#44483D',
  onSurfaceVariant: '#C5C8BA',
  surfaceContainerLowest: '#0C0F09',
  surfaceContainerLow: '#1A1C16',
  surfaceContainer: '#1E201A',
  surfaceContainerHigh: '#282B24',
  surfaceContainerHighest: '#33362E',
  outline: '#8F9285',
  outlineVariant: '#44483D',
  inverseSurface: '#E2E3D8',
  inverseOnSurface: '#2F312A',
  inversePrimary: '#4C662B',
  warning: '#F7BD48',
  warningContainer: '#5E4200',
  onWarningContainer: '#FFDEA6',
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

/** Saved with each wallet, so these are data: changing them changes records. */
export const walletColors = {
  cash: '#007B63',
  online: '#2E5FA3',
  debt: '#A8442F',
  lent: '#1F7A4D',
};
/** What "Xám" was saved as while the cards had other colours. */
export const oldGreys = ['#E9F0DC', '#E0EAD0'];
