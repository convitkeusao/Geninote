import React, { useState } from 'react';
import { NativeModules, StyleSheet, View } from 'react-native';
import {
  AccountRow,
  Card,
  AmountInput,
  Chip,
  Form,
  IconButton,
  InfoRow,
  InputRow,
} from '../../../components';
import { Contacts } from '../../../components/icons/icons';
import { notify, pick } from '../../../components/overlays/Overlays';
import { Data, Wallet, pretty } from '../../../domain/domain';
import { useUnsaved } from '../../../hooks/unsaved';
import { debtSides } from '../utils/debtLabels';
import { debtStarts, type DebtDraft, type DebtKind } from '../utils/debts';

/** A new debt, or one being changed. */
export function DebtForm({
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
  /** A saved debt cannot move to the other side. */
  fixed?: boolean;
  back: () => void;
  done: (draft: DebtDraft) => void;
}) {
  const [draft, setDraft] = useState(start);
  useUnsaved(draft);
  const { kind, name, amount, account, due, note } = draft;
  const set = (part: Partial<DebtDraft>) =>
    setDraft(old => ({ ...old, ...part }));
  const contact = async () => {
    try {
      const picked = await NativeModules.FinanceDevice.open(7);
      if (picked) set({ name: picked });
    } catch {
      notify('Không mở được danh bạ', 'Bạn vẫn có thể gõ tên.');
    }
  };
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
      <Card list>
        <InputRow
          label="Tên"
          value={name}
          set={next => set({ name: next })}
          placeholder={kind === 'lent' ? 'Ai vay bạn?' : 'Bạn vay ai?'}
          maxLength={80}
        >
          <IconButton
            icon={Contacts}
            label="Chọn từ danh bạ"
            onPress={() => void contact()}
            style={s.contact}
          />
        </InputRow>
        <AccountRow
          data={data}
          label={kind === 'lent' ? 'Từ tài khoản' : 'Vào tài khoản'}
          value={account}
          set={next => set({ account: next })}
          none="Không tính vào số dư"
        />
        <InfoRow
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
        <InputRow
          last
          label="Ghi chú"
          value={note}
          set={next => set({ note: next })}
        />
      </Card>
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
    justifyContent: 'center',
    gap: 8,
    paddingTop: 8,
  },
  contact: {
    width: 40,
    height: 48,
    margin: 0,
    marginLeft: -8,
    marginRight: -8,
  },
});
