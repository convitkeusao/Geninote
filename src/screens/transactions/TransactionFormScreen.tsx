import React, { useState } from 'react';
import {
  AccountRow,
  DateRow,
  AmountInput,
  CategoryChoice,
  Fields,
  Form,
  TextInputRow,
} from '../../components/common';
import { Data, Entry } from '../../utils';
import { createEntryDraft } from '../../utils/financeData';
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges';

export function TransactionFormScreen({
  d,
  entry,
  save,
  back,
}: {
  d: Data;
  entry?: Entry;
  save: (entry: Entry) => void;
  back: () => void;
}) {
  const [start] = useState(() => entry ?? createEntryDraft(d, 'expense').item);
  const [amount, setAmount] = useState(String(start.amount || ''));
  const [category, setCategory] = useState(start.category);
  const [wallet, setWallet] = useState(start.wallet);
  const [date, setDate] = useState(start.date);
  const [note, setNote] = useState(start.note);
  useUnsavedChanges(amount, category, wallet, date, note);
  const { kind } = start;
  const moved = kind === 'deposit' || kind === 'withdraw';
  const ready = Number(amount) > 0;

  const submit = () => {
    if (!ready) return;
    save({
      ...start,
      wallet,
      amount: Number(amount),
      date,
      category,
      note: note.trim(),
    });
  };

  return (
    <Form
      title={
        (d.entries.some(e => e.id === start.id) ? 'Sửa ' : 'Ghi ') +
        (moved ? 'giao dịch' : kind === 'income' ? 'khoản thu' : 'khoản chi')
      }
      back={back}
      ready={ready}
      save={submit}
    >
      <AmountInput
        typing={!start.amount}
        label="Số tiền"
        value={amount}
        set={setAmount}
      />
      {!moved && (
        <CategoryChoice
          kind={kind === 'income' ? 'income' : 'expense'}
          value={category}
          set={setCategory}
        />
      )}
      <Fields>
        <AccountRow
          data={d}
          title="Chọn tài khoản"
          value={wallet}
          set={setWallet}
        />
        <DateRow value={date} set={setDate} />
        <TextInputRow label="Ghi chú" value={note} set={setNote} />
      </Fields>
    </Form>
  );
}
