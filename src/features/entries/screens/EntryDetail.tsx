/** One transaction and one transfer: the amount in the middle, the rest in plain rows. */
import React from 'react';
import { StyleSheet } from 'react-native';
import { TouchableRipple } from 'react-native-paper';
import {
  categoryLook,
  DetailPage,
  Hero,
  type Info,
  InfoList,
  type Mark,
} from '../../../components';
import { SyncAlt } from '../../../components/icons/icons';
import {
  type Entry,
  fullDate,
  labels,
  money,
  plus,
  signed,
} from '../../../domain/domain';
import { ReceiptImage } from '../components/ReceiptImage';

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
      <Hero look={look} title={title} amount={amount} />
      <InfoList rows={rows} />
      {children}
    </DetailPage>
  );
}

export function EntryDetail({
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
  // Older versions could attach a PDF, which has no preview.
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
        // The title says it when there is no note.
        ['Danh mục', note && labels[e.category]],
        ['Tài khoản', wallet],
        ['Ngày', fullDate(e.date)],
        ['Đính kèm', pdf && 'Tệp PDF'],
      ]}
    >
      {!!e.attachment && !pdf && (
        <TouchableRipple
          borderless
          onPress={openImage}
          accessibilityLabel="Xem ảnh đính kèm"
          style={s.photo}
        >
          <ReceiptImage uri={e.attachment} style={s.image} resizeMode="cover" />
        </TouchableRipple>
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
  /** "Trả nợ", "Để dành"… */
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
  photo: { marginTop: 24, marginHorizontal: 24, borderRadius: 16 },
  image: { width: '100%', height: 220, borderRadius: 16 },
});
