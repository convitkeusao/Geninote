import React from 'react';
import { StyleSheet } from 'react-native';
import {
  categoryLook,
  DetailPage,
  DetailHero,
  type Info,
  InfoList,
  type Mark,
  PressableBase,
} from '../../components/common';
import { SyncAlt } from '../../components/common/icons/icons';
import { type Entry, fullDate, labels, money, plus, signed } from '../../utils';
import { ReceiptImage } from '../../components/transactions/ReceiptImage';

function Page({
  back,
  edit,
  remove,
  look,
  title,
  amount,
  rows,
  children,
}: {
  back: () => void;
  edit?: () => void;
  remove: () => void;
  look: Mark;
  title: string;
  amount: string;
  rows: Info[];
  children?: React.ReactNode;
}) {
  return (
    <DetailPage back={back} edit={edit} remove={remove}>
      <DetailHero look={look} title={title} amount={amount} />
      <InfoList rows={rows} />
      {children}
    </DetailPage>
  );
}

export function TransactionDetailScreen({
  entry: e,
  wallet,
  back,
  edit,
  remove,
  openImage,
}: {
  entry: Entry;
  wallet: string;
  back: () => void;
  edit: () => void;
  remove: () => void;
  openImage: () => void;
}) {
  const incoming = plus(e);
  const note = e.note.trim();
  const pdf = e.attachment?.endsWith('.pdf');
  return (
    <Page
      back={back}
      edit={edit}
      remove={remove}
      look={categoryLook(e.category)}
      title={note || labels[e.category]}
      amount={signed(e.amount, incoming)}
      rows={[
        ['Danh mục', note && labels[e.category]],
        ['Tài khoản', wallet],
        ['Ngày', fullDate(e.date)],
        ['Đính kèm', pdf && 'Tệp PDF'],
      ]}
    >
      {!!e.attachment && !pdf && (
        <PressableBase
          onPress={openImage}
          accessibilityLabel="Xem ảnh đính kèm"
          style={s.photo}
        >
          <ReceiptImage uri={e.attachment} style={s.image} resizeMode="cover" />
        </PressableBase>
      )}
    </Page>
  );
}

export function TransferDetail({
  from,
  to,
  name,
  amount,
  date,
  note,
  back,
  remove,
}: {
  from: string;
  to: string;
  name: string;
  amount: number;
  date: string;
  note: string;
  back: () => void;
  remove: () => void;
}) {
  return (
    <Page
      back={back}
      remove={remove}
      look={{ icon: SyncAlt }}
      title={note || name}
      amount={money(amount)}
      rows={[
        ['Từ', from],
        ['Đến', to],
        ['Ngày', fullDate(date)],
      ]}
    />
  );
}

const s = StyleSheet.create({
  photo: { marginTop: 8, marginHorizontal: 16, borderRadius: 24 },
  image: { width: '100%', height: 220, borderRadius: 24 },
});
