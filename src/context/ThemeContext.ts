import {
  createContext,
  createElement,
  useContext,
  type ReactNode,
} from 'react';
import { darkColors, heroColors, lightColors } from '../theme/colors';

export const lightTheme = { dark: false, colors: lightColors };
export const darkTheme: AppTheme = { dark: true, colors: darkColors };
export type AppTheme = typeof lightTheme;
const heroThemes: Record<'light' | 'dark', AppTheme> = {
  light: { dark: false, colors: heroColors.light },
  dark: { dark: true, colors: heroColors.dark },
};
export const strongTheme = ({ dark }: AppTheme) =>
  dark ? heroThemes.dark : heroThemes.light;
const ThemeContext = createContext(lightTheme);
export const ThemeProvider = ({
  theme,
  children,
}: {
  theme: AppTheme;
  children: ReactNode;
}) => createElement(ThemeContext.Provider, { value: theme }, children);
export const useAppTheme = () => useContext(ThemeContext);
