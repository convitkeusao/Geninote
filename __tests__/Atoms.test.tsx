import React from 'react';
import { act, create, ReactTestRenderer } from 'react-test-renderer';
import { PaperProvider } from 'react-native-paper';
import { Toggle } from '../src/components/ui/Toggle';
import { darkTheme, lightTheme } from '../src/theme';

jest.mock(
  '../src/components/icons/icons',
  () => new Proxy({}, { get: () => () => null }),
);

describe.each([
  ['sáng', lightTheme],
  ['tối', darkTheme],
] as const)('Atom giao diện %s', (_, theme) => {
  test('công tắc', async () => {
    const toggle = jest.fn();
    let tree!: ReactTestRenderer;
    await act(async () => {
      tree = create(
        <PaperProvider theme={theme}>
          <Toggle
            label="Giao diện tối"
            value={theme === darkTheme}
            onValueChange={toggle}
          />
        </PaperProvider>,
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
