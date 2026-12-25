import {
  createContext,
  createElement,
  useContext,
  type ReactNode,
} from 'react';
import { darkColors, lightColors } from '../theme/colors';

export const lightTheme = { dark: false, colors: lightColors };
export const darkTheme: AppTheme = { dark: true, colors: darkColors };
export type AppTheme = typeof lightTheme;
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
