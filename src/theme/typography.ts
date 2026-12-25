import { Platform } from 'react-native';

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
export const fonts = {
  default: { ...font(), letterSpacing: 0 },
  displayMedium: type(40, 48),
  displaySmall: type(36, 44),
  headlineLarge: type(32, 40),
  headlineMedium: type(28, 36),
  headlineSmall: type(24, 32),
  titleLarge: type(22, 28),
  heading: type(20, 28, true),
  titleMedium: type(16, 24, true),
  bodyLarge: type(16, 24),
  bodyMedium: type(14, 20),
  labelLarge: type(14, 20, true),
  labelMedium: type(12, 16, true),
};
