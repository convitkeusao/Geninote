import { Platform, type ViewStyle } from 'react-native';
import {
  MD3DarkTheme,
  MD3LightTheme,
  configureFonts,
  useTheme,
  type MD3Theme,
} from 'react-native-paper';
import { darkColors, lightColors } from './colors';

// Paper already ships the M3 type scale in Roboto; the Figma file adds one
// heavier headline for large amounts and a bold title for the date on Home.
// Its small styles are a step larger than M3's: 15 for 14 and 12, 13 for 11.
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
    headlineLargeEmphasized: {
      ...MD3LightTheme.fonts.headlineLarge,
      fontFamily: 'sans-serif-medium',
      fontWeight: '500',
    },
    titleLargeBold: {
      ...MD3LightTheme.fonts.titleLarge,
      fontFamily: 'sans-serif',
      fontWeight: '700',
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
      level1: colors.surfaceContainerLow,
      level2: colors.surfaceContainer,
      level3: colors.surfaceContainerHigh,
      level4: colors.surfaceContainerHighest,
      level5: colors.surfaceContainerHighest,
    },
  },
});
export const lightTheme = build(MD3LightTheme, lightColors);
export const darkTheme = build(MD3DarkTheme, darkColors);
export type AppTheme = typeof lightTheme;
/** Paper's useTheme with the roles this app adds. */
export const useAppTheme = () => useTheme<AppTheme>();

export const shape = { pill: 999 };
/** Spacing on the 4dp grid: page edge, between blocks, between sections. */
export const space = { edge: 16, block: 16, section: 24 };
export const componentSize = {
  /** Smallest area a finger can reliably hit. */
  target: 48,
  button: 48,
  /** A list row with one line, and with two. */
  row: 56,
  /** The cards on Home and the main card of the debt pages; larger text may stretch it. */
  card: 132,
  /** The coloured circle in a row, above an empty page, and on the welcome pages. */
  badge: 40,
  tabBar: 80,
  fab: 56,
};
/** Material 3 type scale, one size per role. Other sizes do not compile. */
export const typeScale = {
  /** Field names, tab names, chart axis. */
  label: 13,
  /** Second lines and quiet facts. */
  support: 15,
  /** Rows, buttons, section titles. */
  body: 16,
  /** Page titles and secondary amounts. */
  title: 22,
  /** Dialog-sized headlines and chart totals. */
  headline: 28,
  /** The one main amount of a page. */
  display: 36,
  /** The balance on the home screen. */
  hero: 45,
} as const;
export type TextSize = (typeof typeScale)[keyof typeof typeScale];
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
/** Material 3 letter spacing: none on large text, slightly open on small text. */
export const tracking = (size: number) =>
  size >= 22 ? 0 : size >= 16 ? 0.15 : size >= 14 ? 0.1 : 0.4;
