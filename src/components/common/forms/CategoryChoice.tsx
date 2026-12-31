import React, { useState } from 'react';
import { ChoiceTile, Choices } from './ChoiceTile';
import { categoryLook } from '../media/iconStyles';
import { expense, income, labels } from '../../../utils';

export const common = [
  'food',
  'transport',
  'shopping',
  'utilities',
  'housing',
  'entertainment',
  'health',
];

export function CategoryChoice({
  kind,
  value,
  set,
  taken,
}: {
  kind: 'expense' | 'income';
  value?: string;
  set: (category: string) => void;
  taken?: Set<string>;
}) {
  const [all, setAll] = useState(false);
  const spending = kind === 'expense';
  const list = !spending
    ? Object.keys(income)
    : all
    ? [...new Set([...common, ...Object.keys(expense)])]
    : !value || common.includes(value)
    ? common
    : [...common.slice(0, -1), value];
  return (
    <Choices>
      {list.map(key => (
        <ChoiceTile
          key={key}
          label={labels[key]}
          icon={categoryLook(key).icon}
          tone={categoryLook(key)}
          on={key === value}
          off={taken?.has(key)}
          columns={spending ? 4 : 5}
          onPress={() => set(key)}
        />
      ))}
      {spending && !all && (
        <ChoiceTile
          button
          label="Xem thêm"
          icon={categoryLook('other_expense').icon}
          onPress={() => setAll(true)}
        />
      )}
    </Choices>
  );
}
