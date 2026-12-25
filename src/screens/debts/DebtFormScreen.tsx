import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AccountRow,
  AmountInput,
  Chip,
  SelectField,
  Fields,
  Form,
  TextInputRow,
} from '../../components/common';
import { notify, pick } from '../../components/common/overlays/OverlayHost';
import { Data, Wallet, pretty } from '../../utils';
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges';
import { debtSides } from '../../utils/debtLabels';
import { debtStarts, type DebtDraft, type DebtKind } from '../../utils/debts';

export function DebtFormScreen({
  title,
  data,
  start,
  fixed,
  back,
  done,
}: {
  title: string;
  data: Data;
  start: DebtDraft;
  fixed?: boolean;
  back: () => void;
  done: (draft: DebtDraft) => void;
}) {
  const [draft, setDraft] = useState(start);
  useUnsavedChanges(draft);
  const { kind, name, amount, account, due, note } = draft;
  const set = (part: Partial<DebtDraft>) =>
    setDraft(old => ({ ...old, ...part }));
  return (
    <Form
      title={title}
      back={back}
      ready={Number(amount) > 0}
      save={() => (name.trim() ? done(draft) : notify('Nhập tên người'))}
    >
      {!fixed && (
        <View style={s.sides}>
          {debtSides.map(([key, label]) => (
            <Chip
              key={key}
              label={label}
              on={key === kind}
              onPress={() => set({ kind: key })}
            />
          ))}
        </View>
      )}
      <AmountInput
        label="Số tiền"
        value={amount}
        set={next => set({ amount: next })}
      />
      <Fields>
        <TextInputRow
          label="Tên"
          value={name}
          set={next => set({ name: next })}
          placeholder={kind === 'lent' ? 'Ai vay bạn?' : 'Bạn vay ai?'}
          maxLength={80}
        />
        <AccountRow
          data={data}
          label={kind === 'lent' ? 'Từ tài khoản' : 'Vào tài khoản'}
          value={account}
          set={next => set({ account: next })}
          none="Không tính vào số dư"
        />
        <SelectField
          label="Hạn trả"
          value={due ? pretty(due) : ''}
          onPress={() =>
            pick(
              due,
              next => set({ due: next }),
              true,
              due ? () => set({ due: '' }) : undefined,
            )
          }
        />
        <TextInputRow
          label="Ghi chú"
          value={note}
          set={next => set({ note: next })}
        />
      </Fields>
    </Form>
  );
}
export const newDebt = (kind: DebtKind, account = ''): DebtDraft => ({
  kind,
  name: '',
  amount: '',
  account,
  due: '',
  note: '',
});
export function debtDraft(data: Data, w: Wallet): DebtDraft {
  const { own, other } = debtStarts(data, w);
  return {
    kind: w.kind as DebtKind,
    name: w.name,
    amount: String(own?.amount ?? (Math.abs(w.opening) || '')),
    account: other?.wallet ?? '',
    due: w.due || '',
    note: w.note,
  };
}

const s = StyleSheet.create({
  sides: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 8,
    paddingHorizontal: 16,
  },
});
