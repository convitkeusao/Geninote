/** Pays a debt, collects a loan or saves for a goal, from or to one of the accounts. */
import React, { useState } from 'react';
import {
  Card,
  DateRow,
  AmountInput,
  Form,
  InfoRow,
  InputRow,
  walletMark,
} from '../../../components';
import { choose, notify } from '../../../components/overlays/Overlays';
import {
  Data,
  Wallet,
  balance,
  day,
  money,
  plain,
} from '../../../domain/domain';
import { moveName, transferBetweenWallets } from '../../../domain/finance';
import { useUnsaved } from '../../../hooks/unsaved';

export default function Transfer({
  data,
  save,
  back,
  source,
  target,
}: {
  data: Data;
  save: (data: Data, message: string) => void;
  back: () => void;
  /** What is already chosen, such as the debt being paid or the loan coming back. */
  source?: string;
  target?: string;
}) {
  const byId = (id?: string) => data.wallets.find(w => w.id === id);
  const left = (w: Wallet) => balance(data, w);
  const [from, setFrom] = useState(
    () =>
      source ||
      // A debt or goal is paid from the wallet with the most in it.
      (target && plain(data).sort((a, b) => left(b) - left(a))[0]?.id) ||
      'cash',
  );
  const [to, setTo] = useState(() => target || 'cash');
  const [amount, setAmount] = useState(() => {
    // Most debts are paid back at once.
    const loan = byId(source);
    const debt = byId(target);
    const owed =
      loan?.kind === 'lent' ? loan : debt?.kind === 'debt' ? debt : undefined;
    return owed ? String(Math.abs(left(owed)) || '') : '';
  });
  const [note, setNote] = useState('');
  const [date, setDate] = useState(day());
  useUnsaved(from, to, amount, note, date);
  const giver = byId(from);
  const receiver = byId(to);
  if (!giver || !receiver) return null;
  const action = moveName(giver, receiver);
  const chooseWallet = (title: string, value: string, set: typeof setFrom) =>
    choose({
      title,
      // Never two accounts: money only moves with a debt or a goal.
      items: data.wallets
        .filter(
          w => w.id === from || w.id === to || (!w.kind && !byId(value)?.kind),
        )
        .map(wallet => ({
          value: wallet.id,
          title: wallet.name,
          look: walletMark(wallet),
          detail: money(left(wallet)),
        })),
      value,
      set: id => {
        // Picking the wallet on the other side trades places with it.
        if (id !== from && id !== to) return set(id);
        if (id === value) return;
        setFrom(to);
        setTo(from);
      },
    });
  function submit() {
    const n = Number(amount);
    if (!n) return notify('Nhập số tiền lớn hơn 0');
    const [giving, owing] = [left(giver!), Math.abs(left(receiver!))];
    if (giver!.kind === 'lent' && giving < n)
      return notify(giver!.name + ' chỉ còn nợ ' + money(giving));
    if (receiver!.kind === 'debt' && owing < n)
      return notify('Bạn chỉ còn nợ ' + receiver!.name + ' ' + money(owing));
    if (giver!.kind !== 'debt' && giving < n)
      return notify(
        'Không đủ số dư',
        giver!.name + ' chỉ còn ' + money(giving) + '.',
      );
    try {
      save(
        transferBetweenWallets(data, from, to, n, note.trim(), date),
        receiver!.kind === 'goal' && left(receiver!) + n >= receiver!.target!
          ? 'Đã đạt mục tiêu ' + receiver!.name + '!'
          : 'Đã ' + action.toLowerCase(),
      );
    } catch (error) {
      notify(
        'Chưa lưu được',
        error instanceof Error ? error.message : 'Kiểm tra số tiền.',
      );
    }
  }
  return (
    <Form title={action} back={back} ready={Number(amount) > 0} save={submit}>
      <AmountInput label="Số tiền" value={amount} set={setAmount} />
      <Card list>
        <InfoRow
          label="Từ"
          value={giver.name}
          onPress={() => chooseWallet('Từ', from, setFrom)}
        />
        <InfoRow
          label="Đến"
          value={receiver.name}
          onPress={() => chooseWallet('Đến', to, setTo)}
        />
        <DateRow value={date} set={setDate} />
        <InputRow last label="Ghi chú" value={note} set={setNote} />
      </Card>
    </Form>
  );
}
