import {
  createContext,
  createElement,
  useContext,
  type ReactNode,
} from 'react';
import { Platform, type ViewStyle } from 'react-native';
import { darkColors, lightColors } from './colors';

/** Roboto, Android's own font, in the two weights Material 3 uses. */
export function font(medium = false) {
  if (Platform.OS !== 'android')
    return { fontWeight: medium ? ('500' as const) : ('400' as const) };
  return { fontFamily: medium ? 'sans-serif-medium' : 'sans-serif' };
}
const type = (fontSize: number, lineHeight: number, medium = false) => ({
  ...font(medium),
  fontSize,
  lineHeight,
  letterSpacing: 0,
});
/** Every size of words the app keeps to. */
export const fonts = {
  default: { ...font(), letterSpacing: 0 },
  /** The amount of a form or of one transaction, and that in the strong card. */
  displayMedium: type(40, 48),
  displaySmall: type(36, 44),
  headlineLarge: type(32, 40),
  /** The title of a page. */
  headlineMedium: type(28, 36),
  headlineSmall: type(24, 32),
  titleLarge: type(22, 28),
  /** Over a part of a page. */
  heading: type(20, 28, true),
  titleMedium: type(16, 24, true),
  bodyLarge: type(16, 24),
  bodyMedium: type(14, 20),
  labelLarge: type(14, 20, true),
  labelMedium: type(12, 16, true),
};

export const lightTheme = { dark: false, colors: lightColors };
export const darkTheme: AppTheme = { dark: true, colors: darkColors };
export type AppTheme = typeof lightTheme;
/** Inside a strong card, whose ground is the text colour of the page: the other theme. */
export const strongTheme = ({ dark }: AppTheme) =>
  dark ? lightTheme : onBlack;
const onBlack: AppTheme = {
  dark: true,
  colors: { ...darkColors, track: '#4A4A4A' },
};
const ThemeContext = createContext(lightTheme);
export const ThemeProvider = ({
  theme,
  children,
}: {
  theme: AppTheme;
  children: ReactNode;
}) => createElement(ThemeContext.Provider, { value: theme }, children);
export const useAppTheme = () => useContext(ThemeContext);

export const componentSize = {
  button: 40,
  /** "Lưu", at the bottom of a form. */
  strongButton: 68,
  /** A list row with one line, and with two. */
  row: 56,
  tallRow: 72,
  tabBar: 80,
  rail: 80,
  drawer: 300,
  fab: 64,
};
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
