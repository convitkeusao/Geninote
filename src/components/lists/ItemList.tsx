import React from 'react';
import { Card } from '../layout/Card';
import { InfoRow } from './InfoRow';
import { ItemRow } from './ItemRow';

type Item = Omit<React.ComponentProps<typeof ItemRow>, 'line'> & {
  id: string;
};

/** Lines in a card, with a rule between each two. */
export const ItemList = ({ items }: { items: Item[] }) => (
  <Card list>
    {items.map(({ id, ...item }, i) => (
      <ItemRow key={id} {...item} line={i < items.length - 1} />
    ))}
  </Card>
);

/** Label, value, and whether it is overdue; lines without a value are left out. */
export type Info = [
  label: string,
  value: string | number | false | undefined,
  late?: boolean,
];

/** Facts in a card; nothing at all when there are none. */
export function InfoList({ rows }: { rows: Info[] }) {
  const shown = rows.filter(([, value]) => value);
  if (!shown.length) return null;
  return (
    <Card list>
      {shown.map(([label, value, late], i) => (
        <InfoRow
          key={label}
          label={label}
          value={String(value)}
          late={late}
          last={i === shown.length - 1}
        />
      ))}
    </Card>
  );
}
