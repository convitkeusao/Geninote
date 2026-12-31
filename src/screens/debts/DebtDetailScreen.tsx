import React from 'react';
import {
  Card,
  ButtonRow,
  DetailPage,
  Heading,
  InfoRow,
  ItemList,
  Note,
  ProgressBar,
  TotalAmount,
} from '../../components/common';
import { CallMade, CallReceived } from '../../components/common/icons/icons';
import { pick } from '../../components/common/overlays/OverlayHost';
import {
  Data,
  Entry,
  Wallet,
  dueText,
  fmt,
  money,
  newestFirst,
  plus,
  pretty,
  shortDate,
  signed,
} from '../../utils';
import { debtTone, dueLine, isLate, owed } from '../../utils/debtLabels';
import {
  DebtKind,
  debtProgress,
  debtStart,
  debtStarts,
  debtTerms,
} from '../../utils/debts';

function moveTitle(e: Entry, lent: boolean, returned: boolean, all: boolean) {
  if (e.kind === 'expense') return e.note.trim() || 'Chi tiêu';
  if (returned) return all ? 'Trả hết' : 'Trả một phần';
  return lent ? 'Cho vay thêm' : 'Vay thêm';
}

export function DebtDetailScreen({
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
  const first = own?.amount ?? Math.abs(w.opening) - (w.interest ?? 0);
  const terms = w.months ? debtTerms(data, w) : [];
  const done = terms.filter(x => x.paid >= x.amount).length;
  const history = newestFirst(
    data.entries.filter(e => e.wallet === w.id && e !== own),
  );
  const note = w.note.trim();
  return (
    <DetailPage
      title={w.name}
      what="khoản nợ"
      back={back}
      edit={edit}
      remove={remove}
    >
      <TotalAmount
        label={!left ? 'Đã trả hết' : lent ? 'Còn phải thu' : 'Còn phải trả'}
        amount={left}
      >
        {paid > 0 && (
          <>
            <ProgressBar value={paid / total} color={tone.fill} />
            <Note>{'Đã trả ' + fmt(paid) + ' / ' + money(total)}</Note>
          </>
        )}
      </TotalAmount>
      {!!left && (
        <ButtonRow
          items={[{ title: lent ? 'Thu nợ' : 'Trả nợ', onPress: repay }]}
        />
      )}
      <Card list>
        <InfoRow
          label={w.months ? 'Kỳ tới' : 'Hạn trả'}
          value={!w.due ? '' : left ? dueLine(data, w, today) : pretty(w.due)}
          late={isLate(data, w, today)}
          onPress={
            w.months
              ? undefined
              : () =>
                  pick(
                    w.due || today,
                    setDue,
                    true,
                    w.due ? () => setDue(undefined) : undefined,
                  )
          }
        />
        {!!w.months && (
          <InfoRow label="Mỗi tháng" value={money(terms[0].amount)} />
        )}
        {!!w.interest && (
          <InfoRow label="Lãi và phí" value={money(w.interest)} />
        )}
        {!!note && <InfoRow label="Ghi chú" value={note} />}
      </Card>
      {!!w.months && (
        <>
          <Heading title={'Lịch trả (' + done + '/' + w.months + ' kỳ)'} />
          <ItemList
            items={terms.map(x => {
              const late = x.paid < x.amount && x.date! < today;
              return {
                id: String(x.number),
                title: 'Kỳ ' + x.number + ' · ' + pretty(x.date!),
                detail:
                  x.paid >= x.amount
                    ? lent
                      ? 'Đã thu'
                      : 'Đã trả'
                    : x.paid
                    ? 'Còn ' + money(x.amount - x.paid)
                    : dueText(x.date!, today),
                late,
                amount: money(x.amount),
              };
            })}
          />
        </>
      )}
      <Heading title="Lịch sử" />
      <ItemList
        items={[
          ...history.map((e, i) => {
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
