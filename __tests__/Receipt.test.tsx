import React from 'react';
import { Image, NativeModules } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { act, create, ReactTestRenderer } from 'react-test-renderer';
import { ReceiptImage } from '../src/features/entries/components/ReceiptImage';
import { lightTheme } from '../src/theme';

test('ảnh hóa đơn không có trên máy thì nói rõ, không để ô trống', async () => {
  const readAttachment = jest.fn().mockRejectedValue(new Error('gone'));
  NativeModules.FinanceDevice = { readAttachment };
  const page = (uri: string) => (
    <PaperProvider theme={lightTheme}>
      <ReceiptImage uri={uri} />
    </PaperProvider>
  );
  let tree!: ReactTestRenderer;
  await act(async () => {
    tree = create(page('file:///a.jpg'));
  });
  expect(JSON.stringify(tree.toJSON())).toContain('Ảnh không có trên máy này');
  expect(tree.root.findAllByType(Image)).toHaveLength(0);
  readAttachment.mockResolvedValue('data:image/jpeg;base64,AA');
  await act(async () => tree.update(page('file:///b.jpg')));
  expect(tree.root.findByType(Image).props.source.uri).toMatch(/^data:/);
  await act(async () => tree.unmount());
});
