import React from 'react';
import { PenLine, Trash } from '../icons/icons';
import { Header } from './Header';
import { PageScroll } from './PageScroll';

export function DetailPage({
  title,
  what = '',
  back,
  edit,
  remove,
  children,
}: {
  title?: string;
  what?: string;
  back: () => void;
  edit?: () => void;
  remove: () => void;
  children: React.ReactNode;
}) {
  const action = (verb: string) => (verb + ' ' + what).trim();
  return (
    <>
      <Header
        title={title}
        back={back}
        actions={[
          ...(edit
            ? [{ icon: PenLine, label: action('Sửa'), onPress: edit }]
            : []),
          { icon: Trash, label: action('Xóa'), onPress: remove },
        ]}
      />
      <PageScroll>{children}</PageScroll>
    </>
  );
}
