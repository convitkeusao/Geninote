import React from 'react';
import { Share } from 'react-native';
import {
  Card,
  ButtonRow,
  DetailPage,
  Heading,
  InfoRow,
  ItemList,
  Note,
  ProgressBar,
  Total,
} from '../../../components';
import { CallMade, CallReceived } from '../../../components/icons/icons';
import { notify, pick } from '../../../components/overlays/Overlays';
import {
  Data,
  Entry,
  Wallet,
  fmt,
  money,
  newestFirst,
  plus,
  pretty,
  shortDate,
  signed,
} from '../../../domain/domain';
import { debtTone, dueLine, isLate, owed } from '../utils/debtLabels';
import { DebtKind, debtProgress, debtStart, debtStarts } from '../utils/debts';

function moveTitle(e: Entry, lent: boolean, returned: boolean, all: boolean) {
  if (e.kind === 'expense') return e.note.trim() || 'Chi tiêu';
  if (returned) return all ? 'Trả hết' : 'Trả một phần';
  return lent ? 'Cho vay thêm' : 'Vay thêm';
}

/** One debt: what is left, when it is due and what was paid. */
export function DebtDetail({
  data,
  wallet: w,
  today,
  back,
  edit,
  remove,
  repay,
  setDue,
  openEntry,
}: {
  data: Data;
  wallet: Wallet;
  today: string;
  back: () => void;
  edit: () => void;
  remove: () => void;
  repay: () => void;
  setDue: (due?: string) => void;
  openEntry: (entry: Entry) => void;
}) {
  const lent = w.kind === 'lent';
  const tone = debtTone[w.kind as DebtKind];
  const left = owed(data, w);
  const { paid, total } = debtProgress(data, w);
  const { own } = debtStarts(data, w);
  const start = own?.date ?? debtStart(w);
  const first = own?.amount ?? Math.abs(w.opening);
  const history = newestFirst(
    data.entries.filter(e => e.wallet === w.id && e !== own),
  );
  const note = w.note.trim();
  const ask = () =>
    void Share.share({
      message:
        'Chào ' +
        w.name +
        ', bạn còn nợ mình ' +
        money(left) +
        (w.due ? ', hạn trả ' + pretty(w.due) : '') +
        '. Bạn gửi lại giúp mình nhé!',
    }).catch(() => notify('Không mở được phần chia sẻ'));
  return (
    <DetailPage
      title={w.name}
      what="khoản nợ"
      back={back}
      edit={edit}
      remove={remove}
    >
      <Total
        label={!left ? 'Đã trả hết' : lent ? 'Họ còn nợ' : 'Mình còn nợ'}
        amount={left}
      >
        {paid > 0 && (
          <>
            <ProgressBar value={paid / total} color={tone.fill} />
            <Note>{'Đã trả ' + fmt(paid) + ' / ' + money(total)}</Note>
          </>
        )}
      </Total>
      {!!left && (
        <ButtonRow
          items={[
            { title: lent ? 'Thu nợ' : 'Trả nợ', onPress: repay },
            ...(lent ? [{ title: 'Nhắc nợ', onPress: ask }] : []),
          ]}
        />
      )}
      <Card list>
        <InfoRow
          label="Hạn trả"
          value={!w.due ? '' : left ? dueLine(w, today, true) : pretty(w.due)}
          late={isLate(data, w, today)}
          last={!note}
          onPress={() =>
            pick(
              w.due || today,
              setDue,
              true,
              w.due ? () => setDue(undefined) : undefined,
            )
          }
        />
        {!!note && <InfoRow label="Ghi chú" value={note} last />}
      </Card>
      <Heading title="Lịch sử" />
      <ItemList
        items={[
          ...history.map((e, i) => {
            // Money into a loan makes it bigger; into a debt it pays it back.
            const returned = plus(e) !== lent;
            return {
              id: e.id,
              look: { icon: plus(e) ? CallMade : CallReceived },
              title: moveTitle(e, lent, returned, !left && !i),
              detail: shortDate(e.date, today),
              amount: signed(e.amount, !returned),
              onPress: () => openEntry(e),
            };
          }),
          ...(first
            ? [
                {
                  id: 'start',
                  look: { icon: lent ? CallMade : CallReceived },
                  title: lent ? 'Cho vay' : 'Đi vay',
                  detail: start && shortDate(start, today),
                  amount: money(first),
                },
              ]
            : []),
        ]}
      />
    </DetailPage>
  );
}
