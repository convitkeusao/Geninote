import React, { useState } from 'react';
import { ChoiceTile, Choices } from './ChoiceTile';
import { categoryLook } from '../media/looks';
import { expense, income, labels } from '../../domain/domain';

export const common = [
  'food',
  'transport',
  'shopping',
  'utilities',
  'housing',
  'entertainment',
  'health',
];

/** A circle for each category. */
export function CategoryChoice({
  kind,
  value,
  set,
  taken,
}: {
  kind: 'expense' | 'income';
  value?: string;
  set: (category: string) => void;
  /** Shown faint and cannot be chosen. */
  taken?: Set<string>;
}) {
  const [all, setAll] = useState(false);
  const spending = kind === 'expense';
  // One picked outside the common ones takes the last place of the short list.
  const list = !spending
    ? Object.keys(income)
    : all
    ? // Those on screen already keep their place.
      [...new Set([...common, ...Object.keys(expense)])]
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
