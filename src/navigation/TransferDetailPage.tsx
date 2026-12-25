import React from 'react';
import { moveName } from '../utils/financeData';
import { TransferDetail } from '../screens/transactions/TransactionDetailScreen';
import type { AppModel } from '../hooks/useAppModel';

export function TransferDetailPage({
  app,
  gone,
}: {
  app: AppModel;
  gone: React.ReactElement;
}) {
  const { d, transferId } = app;
  const [from, to] = ['-out', '-in'].map(end =>
    d.entries.find(e => e.id === transferId + end),
  );
  const [giver, receiver] = [from, to].map(e =>
    d.wallets.find(w => w.id === e?.wallet),
  );
  if (!from || !to || !giver || !receiver) return gone;
  const name = moveName(giver, receiver);
  return (
    <TransferDetail
      from={giver.name}
      to={receiver.name}
      name={name}
      amount={from.amount}
      date={from.date}
      note={from.note.replace(/^Chuyển tiền · /, '').trim()}
      back={app.back}
      remove={() => app.removeMove([from, to], name)}
    />
  );
}
