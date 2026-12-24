import { Platform, type ViewStyle } from 'react-native';
import {
  MD3DarkTheme,
  MD3LightTheme,
  configureFonts,
  useTheme,
  type MD3Theme,
} from 'react-native-paper';
import { darkColors, lightColors } from './colors';

// Paper already ships the M3 type scale in Roboto; only its small
// styles are a step larger here: 15 for 14 and 12, 13 for 11.
const larger = (
  name: 'bodyMedium' | 'bodySmall' | 'titleSmall' | 'labelLarge' | 'labelSmall',
  fontSize = 15,
) => ({
  [name]: {
    ...MD3LightTheme.fonts[name],
    fontSize,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
});
const fonts = configureFonts({
  config: {
    ...larger('bodyMedium'),
    ...larger('bodySmall'),
    ...larger('titleSmall'),
    ...larger('labelLarge'),
    ...larger('labelSmall', 13),
    labelMedium: {
      ...MD3LightTheme.fonts.labelMedium,
      fontSize: 14,
      lineHeight: 20,
      letterSpacing: 0.1,
    },
  },
});

const build = (base: MD3Theme, colors: typeof lightColors) => ({
  ...base,
  fonts,
  colors: {
    ...base.colors,
    ...colors,
    // Paper names the surface containers by elevation level.
    elevation: {
      level0: 'transparent',
      level1: colors.surface,
      level2: colors.surface,
      level3: colors.surface,
      level4: colors.surface,
      level5: colors.surface,
    },
  },
});
export const lightTheme = build(MD3LightTheme, lightColors);
export const darkTheme = build(MD3DarkTheme, darkColors);
export type AppTheme = typeof lightTheme;
/** Inside a strong card, whose ground is the text colour of the page: the other theme. */
export const strongTheme = ({ dark }: AppTheme) => (dark ? onWhite : onBlack);
const onWhite = lightTheme;
const onBlack = build(MD3DarkTheme, { ...darkColors, splashLine: '#4A4A4A' });
/** Paper's useTheme with the roles this app adds. */
export const useAppTheme = () => useTheme<AppTheme>();

export const componentSize = {
  button: 48,
  /** A list row with one line, and with two. */
  row: 56,
  tabBar: 80,
  /** M3's medium FAB, and the round button that closes what it opened. */
  fab: 80,
  fabClose: 56,
};
/** The first words of a row in a list. */
export const rowTitle = { fontSize: 17, lineHeight: 24 };
export const row: ViewStyle = {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 12,
};
export const spread: ViewStyle = { ...row, justifyContent: 'space-between' };
export const center: ViewStyle = {
  alignItems: 'center',
  justifyContent: 'center',
};
/** Roboto, Android's own font, in the two weights Material 3 uses. */
export function font(medium = false) {
  if (Platform.OS !== 'android')
    return { fontWeight: medium ? ('500' as const) : ('400' as const) };
  return { fontFamily: medium ? 'sans-serif-medium' : 'sans-serif' };
}
