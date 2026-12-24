import React from 'react';
import { Card } from '../layout/Card';
import { InfoRow } from './InfoRow';
import { ItemRow } from './ItemRow';

type Item = React.ComponentProps<typeof ItemRow> & {
  id: string;
};

/** Lines in a card. */
export const ItemList = ({ items }: { items: Item[] }) => (
  <Card list>
    {items.map(({ id, ...item }) => (
      <ItemRow key={id} {...item} />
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
      {shown.map(([label, value, late]) => (
        <InfoRow key={label} label={label} value={String(value)} late={late} />
      ))}
    </Card>
  );
}
