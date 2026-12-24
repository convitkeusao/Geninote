import React, { useState } from 'react';
import {
  AccountRow,
  Card,
  DateRow,
  AmountInput,
  CategoryChoice,
  Form,
  InputRow,
} from '../../../components';
import { Data, Entry } from '../../../domain/domain';
import { createEntryDraft } from '../../../domain/finance';
import { useUnsaved } from '../../../hooks/unsaved';

/** The one form for an expense or income, new or being changed. Which of the two is chosen before. */
export function EntryForm({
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
  useUnsaved(amount, category, wallet, date, note);
  const { kind } = start;
  // Money moved into or out of an old goal has no category to choose.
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
      <Card list>
        <AccountRow
          data={d}
          title="Chọn tài khoản"
          value={wallet}
          set={setWallet}
        />
        <DateRow value={date} set={setDate} />
        <InputRow last label="Ghi chú" value={note} set={setNote} />
      </Card>
    </Form>
  );
}
