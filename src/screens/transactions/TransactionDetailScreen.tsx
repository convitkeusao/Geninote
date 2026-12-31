import React from 'react';
import {
  categoryLook,
  DetailPage,
  DetailHero,
  type Info,
  InfoList,
  type Mark,
} from '../../components/common';
import { SwapHoriz } from '../../components/common/icons/icons';
import { type Entry, fullDate, labels, money, plus, signed } from '../../utils';
import { AttachedPhoto } from '../../components/transactions/AttachedPhoto';

function Page({
  back,
  edit,
  remove,
  look,
  title,
  amount,
  rows,
  attachment,
  openImage,
}: {
  back: () => void;
  edit?: () => void;
  remove: () => void;
  look: Mark;
  title: string;
  amount: string;
  rows: Info[];
  attachment?: string;
  openImage?: (uri: string) => void;
}) {
  const pdf = attachment?.endsWith('.pdf');
  return (
    <DetailPage back={back} edit={edit} remove={remove}>
      <DetailHero look={look} title={title} amount={amount} />
      <InfoList rows={[...rows, ['Đính kèm', pdf && 'Tệp PDF']]} />
      {openImage && <AttachedPhoto uri={attachment} open={openImage} />}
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
  openImage: (uri: string) => void;
}) {
  const incoming = plus(e);
  const note = e.note.trim();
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
      ]}
      attachment={e.attachment}
      openImage={openImage}
    />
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
      look={{ icon: SwapHoriz }}
      title={name}
      amount={money(amount)}
      rows={[
        ['Từ', from],
        ['Đến', to],
        ['Ngày', fullDate(date)],
        ['Ghi chú', note],
      ]}
    />
  );
}
