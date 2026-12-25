import React from 'react';
import { act, create } from 'react-test-renderer';
import {
  hasUnsavedChanges,
  useUnsavedChanges,
} from '../src/hooks/useUnsavedChanges';

function Form({ name }: { name: string }) {
  useUnsavedChanges(name, { due: '' });
  return null;
}

test('chỉ hỏi khi biểu mẫu khác lúc mở, và thôi hỏi khi đã đóng', () => {
  let tree!: ReturnType<typeof create>;
  act(() => {
    tree = create(<Form name="An" />);
  });
  expect(hasUnsavedChanges()).toBe(false);
  act(() => tree.update(<Form name="Bình" />));
  expect(hasUnsavedChanges()).toBe(true);
  act(() => tree.update(<Form name="An" />));
  expect(hasUnsavedChanges()).toBe(false);
  act(() => tree.update(<Form name="Chi" />));
  act(() => tree.unmount());
  expect(hasUnsavedChanges()).toBe(false);
});
