/** "Ngân sách": what is left this month, then each category. */
import React from 'react';
import {
  Card,
  categoryLook,
  Chip,
  Chips,
  EmptyState,
  Header,
  MeterRow,
  Note,
  PageScroll,
  ProgressBar,
  Total,
} from '../../../components';
import { ChevronDown, Plus } from '../../../components/icons/icons';
import { pickMonth } from '../../../components/overlays/Overlays';
import { Budget, Data, labels, monthName, spent } from '../../../domain/domain';
import { deriveBudgetSummary } from '../../../domain/finance';
import { leftOf, used } from '../utils/budgetText';

export default function Budgets({
  d,
  date,
  setDate,
  today,
  back,
  add,
  open,
}: {
  d: Data;
  /** Any day of the month on show. */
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
            <Total
              label={over ? 'Vượt' : 'Còn lại'}
              amount={Math.abs(max - total)}
              late={over}
            >
              <ProgressBar value={percent} late={over} />
              <Note>{'Đã chi ' + used(total, max)}</Note>
            </Total>
            <Card list>
              {selected.map(b => {
                const cost = spent(d, b);
                return (
                  <MeterRow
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
