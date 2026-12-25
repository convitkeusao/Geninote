import React from 'react';
import {
  Card,
  categoryLook,
  Chip,
  Chips,
  EmptyState,
  Header,
  ProgressRow,
  Note,
  PageScroll,
  ProgressBar,
  TotalAmount,
} from '../../components/common';
import { ChevronDown, Plus } from '../../components/common/icons/icons';
import { pickMonth } from '../../components/common/overlays/OverlayHost';
import { Budget, Data, labels, monthName, spent } from '../../utils';
import { deriveBudgetSummary } from '../../utils/financeData';
import { leftOf, used } from '../../utils/budgetLabels';

export default function BudgetListScreen({
  d,
  date,
  setDate,
  today,
  back,
  add,
  open,
}: {
  d: Data;
  date: string;
  setDate: (date: string) => void;
  today: string;
  back: () => void;
  add: () => void;
  open: (budget: Budget) => void;
}) {
  const { selected, max, total, percent } = deriveBudgetSummary(
    d,
    date.slice(0, 7),
  );
  const over = total > max;
  return (
    <>
      <Header
        title="Ngân sách"
        back={back}
        actions={[{ icon: Plus, label: 'Thêm ngân sách', onPress: add }]}
      />
      <Chips>
        <Chip
          label={monthName(date, today)}
          icon={ChevronDown}
          onPress={() => pickMonth(date, setDate)}
        />
      </Chips>
      <PageScroll>
        {!max ? (
          <EmptyState chips title="Chưa có ngân sách" />
        ) : (
          <>
            <TotalAmount
              label={over ? 'Vượt' : 'Còn lại'}
              amount={Math.abs(max - total)}
              late={over}
            >
              <ProgressBar value={percent} late={over} />
              <Note>{'Đã chi ' + used(total, max)}</Note>
            </TotalAmount>
            <Card list>
              {selected.map(b => {
                const cost = spent(d, b);
                return (
                  <ProgressRow
                    key={b.id}
                    look={categoryLook(b.category)}
                    title={labels[b.category]}
                    value={leftOf(cost, b.limit)}
                    part={cost / b.limit}
                    late={cost > b.limit}
                    onPress={() => open(b)}
                  />
                );
              })}
            </Card>
          </>
        )}
      </PageScroll>
    </>
  );
}
