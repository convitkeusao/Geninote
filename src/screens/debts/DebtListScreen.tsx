import React from 'react';
import {
  Chip,
  Chips,
  EmptyState,
  Header,
  ItemList,
  PageScroll,
  TotalAmount,
} from '../../components/common';
import { Plus } from '../../components/common/icons/icons';
import { Data, Wallet, dueText, money } from '../../utils';
import { debtSides, dueLine, isLate, owed } from '../../utils/debtLabels';
import { type DebtKind, nextDue } from '../../utils/debts';

export function DebtListScreen({
  data,
  today,
  side,
  setSide,
  back,
  open,
  add,
}: {
  data: Data;
  today: string;
  side: DebtKind;
  setSide: (side: DebtKind) => void;
  back: () => void;
  open: (wallet: Wallet) => void;
  add: () => void;
}) {
  const left = (w: Wallet) => owed(data, w);
  const order = (w: Wallet) => (left(w) ? nextDue(data, w) ?? '9998' : '9999');
  const people = data.wallets
    .filter(w => w.kind === side)
    .sort((a, b) => order(a).localeCompare(order(b)) || left(b) - left(a));
  const lent = side === 'lent';
  return (
    <>
      <Header
        title="Sổ nợ"
        back={back}
        actions={[
          {
            icon: Plus,
            label: lent ? 'Ghi cho vay' : 'Ghi đi vay',
            onPress: add,
          },
        ]}
      />
      <Chips>
        {debtSides.map(([key, label]) => (
          <Chip
            key={key}
            label={label}
            on={key === side}
            onPress={() => setSide(key)}
          />
        ))}
      </Chips>
      <PageScroll>
        {!people.length ? (
          <EmptyState
            chips
            title={lent ? 'Chưa có khoản cho vay' : 'Chưa có khoản vay'}
          />
        ) : (
          <>
            <TotalAmount
              label={lent ? 'Còn phải thu' : 'Còn phải trả'}
              amount={people.reduce((n, w) => n + left(w), 0)}
            />
            <ItemList
              items={people.map(w => ({
                id: w.id,
                look: { letter: w.name },
                title: w.name,
                detail: !left(w)
                  ? 'Đã trả hết'
                  : isLate(data, w, today)
                  ? dueText(nextDue(data, w)!, today)
                  : dueLine(data, w, today) || w.note,
                late: isLate(data, w, today),
                amount: money(left(w)),
                onPress: () => open(w),
              }))}
            />
          </>
        )}
      </PageScroll>
    </>
  );
}
