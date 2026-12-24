import React from 'react';
import {
  ButtonRow,
  DetailPage,
  Heading,
  InfoList,
  ItemList,
  Note,
  ProgressBar,
  Total,
  walletLook,
} from '../../../components';
import { AddCircle, RemoveCircle } from '../../../components/icons/icons';
import {
  Data,
  Entry,
  Wallet,
  money,
  newestFirst,
  plus,
  shortDate,
  signed,
  transferPartner,
} from '../../../domain/domain';
import { goalDue, goalPlan } from '../utils/goalPlan';

/** One goal: how far it is, what is still needed and every move. */
export function GoalDetail({
  data,
  goal,
  today,
  back,
  edit,
  remove,
  put,
  take,
  openEntry,
}: {
  data: Data;
  goal: Wallet;
  today: string;
  back: () => void;
  edit: () => void;
  remove: () => void;
  /** Money into the goal, and out of it. */
  put: () => void;
  take: () => void;
  openEntry: (entry: Entry) => void;
}) {
  const look = walletLook(goal.type);
  const { saved, target, missing, months, monthly, ratio, percent } = goalPlan(
    data,
    goal,
    today,
  );
  const history = newestFirst(data.entries.filter(e => e.wallet === goal.id));
  const partner = transferPartner(data);
  const items = [
    ...history.map(e => {
      const into = plus(e);
      const other = partner(e);
      return {
        id: e.id,
        look: { icon: into ? AddCircle : RemoveCircle },
        title: into
          ? 'Để dành' + (other ? ' từ ' + other : '')
          : 'Rút ra' + (other ? ' về ' + other : ''),
        detail: shortDate(e.date, today),
        amount: signed(e.amount, into),
        onPress: () => openEntry(e),
      };
    }),
    ...(goal.opening
      ? [
          {
            id: 'start',
            look: { icon: AddCircle },
            title: 'Có sẵn từ đầu',
            amount: money(goal.opening),
          },
        ]
      : []),
  ];
  return (
    <DetailPage
      title={goal.name}
      what="mục tiêu"
      back={back}
      edit={edit}
      remove={remove}
    >
      <Total label="Đã để dành" amount={saved}>
        <ProgressBar value={ratio} color={look.fill} />
        <Note>
          {missing
            ? percent + '% của ' + money(target)
            : 'Đã đạt mục tiêu ' + money(target)}
        </Note>
      </Total>
      <ButtonRow
        items={[
          { title: 'Để dành', onPress: put },
          { title: 'Rút ra', onPress: take },
        ]}
      />
      <InfoList
        rows={[
          ['Còn thiếu', missing && money(missing)],
          [
            'Hạn',
            missing && months !== undefined && goalDue(goal.due!, months),
            (months ?? 0) < 0,
          ],
          ['Mỗi tháng', monthly && money(monthly)],
        ]}
      />
      {items.length > 0 && (
        <>
          <Heading title="Lịch sử" />
          <ItemList items={items} />
        </>
      )}
    </DetailPage>
  );
}
