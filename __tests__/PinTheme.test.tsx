import React from 'react';
import { NativeModules } from 'react-native';
import { act, create, ReactTestRenderer } from 'react-test-renderer';
import { initial, type Data } from '../src/utils';
import { ThemeProvider } from '../src/theme';

let mockData: Data | undefined;
let mockPhone: 'light' | 'dark' = 'light';
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({
  __esModule: true,
  default: () => mockPhone,
}));
jest.mock('react-native-safe-area-context', () => {
  const inset = { top: 0, right: 0, bottom: 0, left: 0 };
  const { createContext } = jest.requireActual<typeof React>('react');
  return {
    SafeAreaProvider: ({ children }: { children: React.ReactNode }) => children,
    SafeAreaInsetsContext: createContext(inset),
    useSafeAreaInsets: () => inset,
  };
});
jest.mock('../src/navigation/MainNavigator', () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock('../src/hooks/useFinance', () => ({
  useFinance: () => ({ data: mockData, failed: false, load: () => {} }),
}));
jest.mock('../src/hooks/usePin', () => ({
  usePin: () => ({ screen: mockData ? null : 'PIN', enabled: true }),
}));
const theme = jest.fn();
const keepTheme = jest.fn();
NativeModules.FinanceLock = { theme, keepTheme };
const App = (require('../App') as typeof import('../App')).default;

let tree: ReactTestRenderer;
const open = () =>
  act(async () => {
    tree = create(<App />);
  });
const isDark = () => tree.root.findByType(ThemeProvider).props.theme.dark;
beforeEach(() => {
  mockData = undefined;
  mockPhone = 'light';
  theme.mockReset().mockReturnValue('system');
  keepTheme.mockReset();
});
afterEach(async () => {
  await act(async () => tree.unmount());
});

test.each([
  ['dark', 'light', true],
  ['light', 'dark', false],
  ['system', 'dark', true],
  ['system', 'light', false],
] as const)(
  'màn PIN: app chọn %s, điện thoại %s',
  async (chosen, phone, dark) => {
    theme.mockReturnValue(chosen);
    mockPhone = phone;
    await open();
    expect(isDark()).toBe(dark);
    expect(keepTheme).not.toHaveBeenCalled();
  },
);

test('mở khóa xong thì theo dữ liệu và ghi nhớ khi đổi giao diện', async () => {
  await open();
  const show = (change: Partial<Data>) => {
    mockData = { ...initial, ...change };
    return act(async () => tree.update(<App />));
  };
  await show({ dark: true, themeMode: undefined });
  expect(isDark()).toBe(true);
  expect(keepTheme).toHaveBeenLastCalledWith('dark');
  await show({ dark: false, themeMode: undefined });
  expect(isDark()).toBe(false);
  expect(keepTheme).toHaveBeenLastCalledWith('light');
  await show({ themeMode: 'system' });
  expect(keepTheme).toHaveBeenLastCalledWith('system');
});
