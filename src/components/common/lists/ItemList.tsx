import React from 'react';
import { Card } from '../layout/Card';
import { InfoRow } from './InfoRow';
import { ItemRow } from './ItemRow';

type Item = React.ComponentProps<typeof ItemRow> & {
  id: string;
};

export const ItemList = ({ items }: { items: Item[] }) => (
  <Card list>
    {items.map(({ id, ...item }) => (
      <ItemRow key={id} {...item} />
    ))}
  </Card>
);

export type Info = [
  label: string,
  value: string | number | false | undefined,
  late?: boolean,
];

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
