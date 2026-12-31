import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AccountRow,
  DateRow,
  AmountInput,
  CategoryChoice,
  Fields,
  Form,
  QuickAmounts,
  Text,
  TextInputRow,
} from '../../components/common';
import { Notes } from '../../components/common/icons/icons';
import { useAppTheme } from '../../theme';
import { Data, Entry } from '../../utils';
import { createEntryDraft } from '../../utils/financeData';
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges';

const usual = {
  expense: [20_000, 50_000, 100_000, 200_000],
  income: [500_000, 1_000_000, 5_000_000, 10_000_000],
};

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
  const { colors } = useAppTheme();
  const [start] = useState(() => entry ?? createEntryDraft(d, 'expense').item);
  const [amount, setAmount] = useState(String(start.amount || ''));
  const [category, setCategory] = useState(start.category);
  const [wallet, setWallet] = useState(start.wallet);
  const [date, setDate] = useState(start.date);
  const [note, setNote] = useState(start.note);
  useUnsavedChanges(amount, category, wallet, date, note);
  const { kind } = start;
  const moved = kind === 'deposit' || kind === 'withdraw';
  const side = kind === 'income' ? 'income' : 'expense';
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
      <QuickAmounts amounts={usual[side]} value={amount} set={setAmount} />
      {!moved && (
        <View style={s.group}>
          <Text
            variant="titleMedium"
            style={[s.title, { color: colors.onSplash }]}
          >
            Danh mục
          </Text>
          <CategoryChoice kind={side} value={category} set={setCategory} />
        </View>
      )}
      <Fields>
        <AccountRow
          data={d}
          title="Chọn tài khoản"
          value={wallet}
          set={setWallet}
        />
        <DateRow value={date} set={setDate} />
        <TextInputRow icon={Notes} label="Ghi chú" value={note} set={setNote} />
      </Fields>
    </Form>
  );
}

const s = StyleSheet.create({
  group: { gap: 8 },
  title: { paddingHorizontal: 20 },
});
