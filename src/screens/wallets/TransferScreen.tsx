import React, { useState } from 'react';
import {
  DateRow,
  AmountInput,
  SelectField,
  Fields,
  Form,
  TextInputRow,
  walletMark,
} from '../../components/common';
import {
  Notes,
  Savings,
  UserRound,
  Wallet as WalletIcon,
} from '../../components/common/icons/icons';
import { choose, notify } from '../../components/common/overlays/OverlayHost';
import { Data, Wallet, balance, day, money, plain } from '../../utils';
import { moveName, transferBetweenWallets } from '../../utils/financeData';
import { dueAmount } from '../../utils/debts';
import { RepayChoice } from '../debts/RepayChoice';
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges';

const endIcon = ({ kind }: Wallet) =>
  kind === 'goal' ? Savings : kind ? UserRound : WalletIcon;

export default function TransferScreen({
  data,
  save,
  back,
  source,
  target,
}: {
  data: Data;
  save: (data: Data, message: string) => void;
  back: () => void;
  source?: string;
  target?: string;
}) {
  const byId = (id?: string) => data.wallets.find(w => w.id === id);
  const left = (w: Wallet) => balance(data, w);
  const [from, setFrom] = useState(
    () =>
      source ||
      (target && plain(data).sort((a, b) => left(b) - left(a))[0]?.id) ||
      'cash',
  );
  const [to, setTo] = useState(() => target || 'cash');
  const [amount, setAmount] = useState(() => {
    const loan = byId(source);
    const debt = byId(target);
    const owed =
      loan?.kind === 'lent' ? loan : debt?.kind === 'debt' ? debt : undefined;
    return owed ? String(dueAmount(data, owed) || '') : '';
  });
  const [note, setNote] = useState('');
  const [date, setDate] = useState(day());
  useUnsavedChanges(from, to, amount, note, date);
  const giver = byId(from);
  const receiver = byId(to);
  if (!giver || !receiver) return null;
  const action = moveName(giver, receiver);
  const loan =
    receiver.kind === 'debt'
      ? receiver
      : giver.kind === 'lent'
      ? giver
      : undefined;
  const owed = loan ? Math.abs(left(loan)) : 0;
  const chooseWallet = (title: string, value: string, set: typeof setFrom) =>
    choose({
      title,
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
      return notify('Chỉ còn phải thu ' + giver!.name + ' ' + money(giving));
    if (receiver!.kind === 'debt' && owing < n)
      return notify('Chỉ còn phải trả ' + receiver!.name + ' ' + money(owing));
    if (giver!.kind !== 'debt' && giving < n)
      return notify(
        'Không đủ số dư',
        giver!.name + ' chỉ còn ' + money(giving) + '.',
      );
    const settled = loan && n === owed;
    try {
      const next = transferBetweenWallets(data, from, to, n, note.trim(), date);
      save(
        next,
        receiver!.kind === 'goal' && left(receiver!) + n >= receiver!.target!
          ? 'Đã đạt mục tiêu ' + receiver!.name + '!'
          : settled
          ? 'Đã tất toán ' + loan.name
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
      {!!loan && owed > 0 && (
        <RepayChoice
          left={owed}
          due={dueAmount(data, loan)}
          lent={loan.kind === 'lent'}
          value={amount}
          set={setAmount}
        />
      )}
      <Fields>
        <SelectField
          label="Từ"
          icon={endIcon(giver)}
          value={giver.name}
          onPress={() => chooseWallet('Từ', from, setFrom)}
        />
        <SelectField
          label="Đến"
          icon={endIcon(receiver)}
          value={receiver.name}
          onPress={() => chooseWallet('Đến', to, setTo)}
        />
        <DateRow value={date} set={setDate} />
        <TextInputRow icon={Notes} label="Ghi chú" value={note} set={setNote} />
      </Fields>
    </Form>
  );
}
