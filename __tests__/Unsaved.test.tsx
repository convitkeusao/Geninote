import React from 'react';
import { act, create } from 'react-test-renderer';
import { hasUnsaved, useUnsaved } from '../src/hooks/unsaved';

function Form({ name }: { name: string }) {
  useUnsaved(name, { due: '' });
  return null;
}

test('chỉ hỏi khi biểu mẫu khác lúc mở, và thôi hỏi khi đã đóng', () => {
  let tree!: ReturnType<typeof create>;
  act(() => {
    tree = create(<Form name="An" />);
  });
  expect(hasUnsaved()).toBe(false);
  act(() => tree.update(<Form name="Bình" />));
  expect(hasUnsaved()).toBe(true);
  act(() => tree.update(<Form name="An" />));
  expect(hasUnsaved()).toBe(false);
  act(() => tree.update(<Form name="Chi" />));
  act(() => tree.unmount());
  expect(hasUnsaved()).toBe(false);
});
