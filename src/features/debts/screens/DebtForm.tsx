import React, { useState } from 'react';
import { Keyboard, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Data, Wallet } from '../../../domain/domain';
import { DebtDraft, DebtKind } from '../utils/debts';
import { notify } from '../../../components/overlays/Overlays';
import { FormScroll } from '../../../components/ui/FormScroll';
import { KeyboardRoom } from '../../../components/ui/KeyboardRoom';
import { PageHeader } from '../../../components/ui/PageHeader';
import { DebtFields } from '../components/DebtFields';
import { PageFooter } from '../../../components/ui/PageFooter';
import { useUnsaved } from '../../../hooks/unsaved';
import { debtSides } from '../utils/debtLabels';

/** 17d · Thêm khoản nợ. Also changes one, and corrects a line of a paper book. */
export function DebtForm({
  title,
  button = 'Lưu',
  start,
  fixed,
  noReminder,
  back,
  paste,
  done,
}: {
  title: string;
  button?: string;
  start: DebtDraft;
  /** A saved debt cannot move to the other side. */
  fixed?: boolean;
  noReminder?: boolean;
  back: () => void;
  paste?: () => void;
  done: (draft: DebtDraft) => void;
}) {
  const { top } = useSafeAreaInsets();
  const [draft, setDraft] = useState(start);
  useUnsaved(draft);
  return (
    <KeyboardRoom above={top} style={s.grow}>
      <PageHeader title={title} back={back} />
      <FormScroll contentStyle={s.form}>
        <DebtFields
          sides={fixed ? undefined : debtSides}
          caption="Số tiền"
          value={draft}
          set={part => setDraft(old => ({ ...old, ...part }))}
          noReminder={noReminder}
          paste={paste}
        />
      </FormScroll>
      <PageFooter
        title={button}
        ready={Number(draft.amount) > 0}
        onPress={() => {
          Keyboard.dismiss();
          if (!draft.name.trim() || !Number(draft.amount))
            return notify('Còn thiếu thông tin', 'Nhập tên người và số tiền.');
          done(draft);
        }}
      />
    </KeyboardRoom>
  );
}
export const newDebt = (kind: DebtKind): DebtDraft => ({
  kind,
  name: '',
  amount: '',
  due: '',
  note: '',
  remind: true,
});
export const debtDraft = (w: Wallet, data: Data): DebtDraft => ({
  kind: w.kind as DebtKind,
  name: w.name,
  amount: String(Math.abs(w.opening) || ''),
  due: w.due || '',
  note: w.note,
  remind: !data.silent?.includes(w.id),
});

const s = StyleSheet.create({
  grow: { flex: 1 },
  form: { gap: 20, paddingTop: 12, paddingHorizontal: 24, paddingBottom: 20 },
});
