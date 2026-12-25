import React from 'react';
import { act, create, ReactTestRenderer } from 'react-test-renderer';
import { StyleSheet } from 'react-native';
import { TotalAmount } from '../src/components/common';
import { Toggle } from '../src/components/common/buttons/Toggle';
import { darkTheme, lightTheme, ThemeProvider } from '../src/theme';
import { Text } from '../src/components/common';

jest.mock(
  '../src/components/common/icons/icons',
  () => new Proxy({}, { get: () => () => null }),
);

describe.each([
  ['sáng', lightTheme],
  ['tối', darkTheme],
] as const)('Atom giao diện %s', (_, theme) => {
  test('chữ trên thẻ chính ngược màu với nền thẻ', async () => {
    let tree!: ReactTestRenderer;
    await act(async () => {
      tree = create(
        <ThemeProvider theme={theme}>
          <TotalAmount label="Tổng" amount={5} />
        </ThemeProvider>,
      );
    });
    const { colors } = theme;
    const other = theme === darkTheme ? lightTheme : darkTheme;
    const ground = tree.root.findAll(
      x =>
        StyleSheet.flatten(x.props.style)?.backgroundColor === colors.onSplash,
    );
    expect(ground.length).toBeGreaterThan(0);
    const [label, amount] = tree.root
      .findAllByType(Text)
      .map(x => StyleSheet.flatten(x.props.style).color);
    expect(label).toBe(other.colors.onSplashMuted);
    expect(amount).toBe(other.colors.onSplash);
    await act(async () => tree.unmount());
  });
  test('công tắc', async () => {
    const toggle = jest.fn();
    let tree!: ReactTestRenderer;
    await act(async () => {
      tree = create(
        <ThemeProvider theme={theme}>
          <Toggle
            label="Giao diện tối"
            value={theme === darkTheme}
            onValueChange={toggle}
          />
        </ThemeProvider>,
      );
    });
    const buttons = tree.root.findAll(
      node => typeof node.props?.onPress === 'function',
      { deep: false },
    );
    const control = buttons.find(b => b.props.accessibilityRole === 'switch')!;
    expect(control.props.accessibilityState.checked).toBe(theme === darkTheme);
    control.props.onPress();
    expect(toggle).toHaveBeenCalledTimes(1);
    await act(async () => tree.unmount());
  });
});
