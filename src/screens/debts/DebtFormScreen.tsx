import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AccountRow,
  AmountInput,
  Chip,
  Chips,
  Note,
  Text,
  SelectField,
  Fields,
  Form,
  QuickAmounts,
  TextInputRow,
} from '../../components/common';
import {
  EventRepeat,
  Calendar,
  ChevronDown,
  Notes,
  UserRound,
} from '../../components/common/icons/icons';
import {
  choose,
  notify,
  pick,
} from '../../components/common/overlays/OverlayHost';
import { Data, Wallet, day, fmt, money, pretty } from '../../utils';
import { useAppTheme } from '../../theme';
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges';
import {
  addMonths,
  debtStarts,
  type DebtDraft,
  type DebtKind,
  interestOf,
} from '../../utils/debts';

const usualTerms = [1, 3, 6, 9, 12];
const termName = (months: number) =>
  months > 1 ? months + ' tháng' : 'Trả một lần';
const otherTerms = Array.from({ length: 35 }, (_, i) => String(i + 2)).concat(
  '48',
  '60',
);

export function DebtFormScreen({
  title,
  data,
  start,
  back,
  done,
}: {
  title: string;
  data: Data;
  start: DebtDraft;
  back: () => void;
  done: (draft: DebtDraft) => void;
}) {
  const [draft, setDraft] = useState(start);
  useUnsavedChanges(draft);
  const { colors } = useAppTheme();
  const { kind, name, amount, account, due, note, months, monthly } = draft;
  const set = (part: Partial<DebtDraft>) =>
    setDraft(old => ({ ...old, ...part }));
  const split = months > 1;
  const setMonths = (next: number) =>
    set({
      months: next,
      due: next > 1 ? due || addMonths(day(), 1) : due,
    });
  const each = Math.ceil(Number(amount) / months);
  const interest = interestOf(draft);
  const submit = () => {
    if (!name.trim()) return notify('Nhập tên');
    if (split && monthly && Number(monthly) < each)
      return notify(
        'Số tiền mỗi tháng chưa đủ',
        'Tối thiểu ' + money(each) + ' để trả đủ trong ' + months + ' tháng.',
      );
    done(draft);
  };
  return (
    <Form title={title} back={back} ready={Number(amount) > 0} save={submit}>
      <AmountInput
        label="Số tiền"
        value={amount}
        set={next => set({ amount: next })}
      />
      <QuickAmounts
        amounts={[100_000, 500_000, 1_000_000, 5_000_000]}
        value={amount}
        set={next => set({ amount: next })}
      />
      <View>
        <Text
          variant="titleMedium"
          style={[s.title, { color: colors.onSplash }]}
        >
          Kỳ hạn trả
        </Text>
        <Chips>
          {usualTerms.map(n => (
            <Chip
              key={n}
              label={termName(n)}
              on={n === months}
              onPress={() => setMonths(n)}
            />
          ))}
          <Chip
            label={usualTerms.includes(months) ? 'Khác' : termName(months)}
            hint="Chọn số tháng khác"
            on={!usualTerms.includes(months)}
            icon={ChevronDown}
            onPress={() =>
              choose({
                title: 'Số tháng trả',
                items: otherTerms.map(value => ({
                  value,
                  title: value + ' tháng',
                })),
                value: String(months),
                set: value => setMonths(Number(value)),
              })
            }
          />
        </Chips>
      </View>
      <Fields>
        <TextInputRow
          label="Tên"
          icon={UserRound}
          value={name}
          set={next => set({ name: next })}
          placeholder={
            kind === 'lent' ? 'Tên người vay' : 'Người hoặc đơn vị cho vay'
          }
          maxLength={80}
        />
        <AccountRow
          data={data}
          label={kind === 'lent' ? 'Từ tài khoản' : 'Vào tài khoản'}
          value={account}
          set={next => set({ account: next })}
          none="Không tính vào số dư"
        />
        {split && (
          <TextInputRow
            label={kind === 'lent' ? 'Thu mỗi tháng' : 'Trả mỗi tháng'}
            icon={EventRepeat}
            number
            maxLength={19}
            value={monthly && fmt(Number(monthly))}
            set={next =>
              set({ monthly: next.replace(/\D/g, '').replace(/^0+/, '') })
            }
            placeholder={amount ? fmt(each) : 'Tự chia đều'}
          />
        )}
        <SelectField
          label={split ? 'Kỳ đầu tiên' : 'Hạn trả'}
          icon={Calendar}
          value={due ? pretty(due) : ''}
          onPress={() =>
            pick(
              due,
              next => set({ due: next }),
              true,
              due && !split ? () => set({ due: '' }) : undefined,
            )
          }
        />
        <TextInputRow
          label="Ghi chú"
          icon={Notes}
          value={note}
          set={next => set({ note: next })}
        />
      </Fields>
      {split && Number(amount) > 0 && (
        <View style={s.title}>
          <Note>
            {'Tổng phải trả ' +
              money(Number(amount) + interest) +
              ' trong ' +
              months +
              ' tháng' +
              (interest ? ', gồm ' + money(interest) + ' lãi và phí.' : '.')}
          </Note>
        </View>
      )}
    </Form>
  );
}
const s = StyleSheet.create({
  title: { paddingHorizontal: 20 },
});

export const newDebt = (kind: DebtKind, account = ''): DebtDraft => ({
  kind,
  name: '',
  amount: '',
  account,
  due: '',
  note: '',
  months: 1,
  monthly: '',
});
export function debtDraft(data: Data, w: Wallet): DebtDraft {
  const { own, other } = debtStarts(data, w);
  const { months = 1, interest = 0 } = w;
  const amount = own?.amount ?? Math.abs(w.opening) - interest;
  return {
    kind: w.kind as DebtKind,
    name: w.name,
    amount: String(amount || ''),
    months,
    monthly: interest ? String((amount + interest) / months) : '',
    account: other?.wallet ?? '',
    due: w.due || '',
    note: w.note,
  };
}
