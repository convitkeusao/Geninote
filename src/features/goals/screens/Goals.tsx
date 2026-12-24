/** "Mục tiêu": what is being saved for, the soonest first. */
import React from 'react';
import {
  Card,
  EmptyState,
  Header,
  MeterRow,
  PageScroll,
  Total,
  walletLook,
} from '../../../components';
import { Plus } from '../../../components/icons/icons';
import { Data, Wallet, balance, fmt, money } from '../../../domain/domain';
import { goalDue, goalPlan } from '../utils/goalPlan';

export function Goals({
  data,
  today,
  back,
  open,
  add,
}: {
  data: Data;
  today: string;
  back: () => void;
  open: (goal: Wallet) => void;
  add: () => void;
}) {
  // Reached ones go last, after those without a date.
  const order = (w: Wallet) =>
    balance(data, w) >= (w.target || 0) ? '9999' : w.due ?? '9998';
  const goals = data.wallets
    .filter(w => w.kind === 'goal')
    .sort((a, b) => order(a).localeCompare(order(b)));
  return (
    <>
      <Header
        title="Mục tiêu"
        back={back}
        actions={[{ icon: Plus, label: 'Thêm mục tiêu', onPress: add }]}
      />
      <PageScroll>
        {!goals.length ? (
          <EmptyState title="Chưa có mục tiêu nào" />
        ) : (
          <>
            <Total
              label="Đã để dành"
              amount={goals.reduce((n, w) => n + balance(data, w), 0)}
            />
            <Card list>
              {goals.map(goal => {
                const { saved, target, missing, months, ratio, percent } =
                  goalPlan(data, goal, today);
                return (
                  <MeterRow
                    key={goal.id}
                    look={walletLook(goal.type)}
                    title={goal.name}
                    value={missing ? percent + '%' : 'Đã đạt'}
                    part={ratio}
                    detail={
                      missing && months !== undefined
                        ? goalDue(goal.due!, months)
                        : missing
                        ? fmt(saved) + ' / ' + money(target)
                        : money(target)
                    }
                    late={!!missing && (months ?? 0) < 0}
                    onPress={() => open(goal)}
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
