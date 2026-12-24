/** "Sổ nợ": who owes whom, the soonest due first. */
import React from 'react';
import {
  Chip,
  Chips,
  EmptyState,
  Header,
  ItemList,
  PageScroll,
  Total,
} from '../../../components';
import { Plus } from '../../../components/icons/icons';
import { Data, Wallet, dueText, money } from '../../../domain/domain';
import { debtSides, dueLine, isLate, owed } from '../utils/debtLabels';
import type { DebtKind } from '../utils/debts';

export function DebtBook({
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
  // Paid ones go last, then those without a date.
  const order = (w: Wallet) => (left(w) ? w.due ?? '9998' : '9999');
  const people = data.wallets
    .filter(w => w.kind === side)
    .sort((a, b) => order(a).localeCompare(order(b)) || left(b) - left(a));
  const lent = side === 'lent';
  return (
    <>
      <Header
        title="Sổ nợ"
        back={back}
        actions={[{ icon: Plus, label: 'Thêm khoản nợ', onPress: add }]}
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
            title={lent ? 'Chưa ai nợ bạn' : 'Bạn không nợ ai'}
          />
        ) : (
          <>
            <Total
              label="Còn nợ"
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
                  ? dueText(w.due!, today)
                  : dueLine(w, today) || w.note,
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
