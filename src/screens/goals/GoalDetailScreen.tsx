import React from 'react';
import {
  ButtonRow,
  DetailPage,
  Heading,
  InfoList,
  ItemList,
  Note,
  ProgressBar,
  TotalAmount,
  walletLook,
} from '../../components/common';
import { AddCircle, RemoveCircle } from '../../components/common/icons/icons';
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
} from '../../utils';
import { goalDue, goalPlan } from '../../utils/goalPlan';

export function GoalDetailScreen({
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
      <TotalAmount label="Đã để dành" amount={saved}>
        <ProgressBar value={ratio} color={look.fill} />
        <Note>
          {missing
            ? percent + '% của ' + money(target)
            : 'Đã đạt mục tiêu ' + money(target)}
        </Note>
      </TotalAmount>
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
