/**
 * The three setup steps after "Tạo ví", from the Figma page
 * "3. Màn hình – Đợt 1": 00f Giao dịch đầu tiên (Bước 1/3), 00g Ngân sách
 * tháng (2/3) and 00h Sổ nợ (3/3). "Bỏ qua" always leads to the next step.
 */
import React, { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { Text } from 'react-native-paper';
import { Budget, fmt, uid } from '../../../domain/domain';
import { categoryIcons } from '../../../components/ui/categoryIcons';
import { notify } from '../../../components/overlays/Overlays';
import { useAppTheme } from '../../../theme';
import { Step } from '../../../components/ui/Step';
import { Amount, digits } from '../../../components/ui/Amount';
import { PillItem } from '../../../components/ui/Pill';
import { Heading, SwitchRow } from '../../../components/ui/formRows';
import { shortLabel } from '../../../components/ui/CategoryPicker';
import { type DebtDraft, DebtFields } from '../../debts';

// Suggested shares of a monthly budget, from the Figma frame 00g.
const split: [string, number][] = [
  ['food', 0.375],
  ['transport', 0.125],
  ['utilities', 0.1875],
  ['shopping', 0.1875],
  ['other_expense', 0.125],
];
const round = (n: number) => Math.round(n / 50_000) * 50_000;
/** The total shared out by category; the last one takes what is left. */
export function shareOut(total: number): Record<string, number> {
  let left = total;
  return Object.fromEntries(
    split.map(([key, share], i) => {
      const part =
        i === split.length - 1 ? left : Math.min(left, round(total * share));
      left -= part;
      return [key, part];
    }),
  );
}

/** 00g · Ngân sách tháng (Bước 2/3). */
export function BudgetStep({
  month,
  save,
  skip,
}: {
  month: string;
  save: (budgets: Budget[], alerts: boolean) => void;
  skip: () => void;
}) {
  const { colors } = useAppTheme();
  const [parts, setParts] = useState(shareOut(0));
  const [warn, setWarn] = useState(true);
  // Only the shares are kept, so the total above always matches the rows.
  const total = split.reduce((n, [key]) => n + parts[key], 0);
  const submit = () => {
    if (!total) {
      notify('Nhập ngân sách', 'Số tiền phải lớn hơn 0.');
      return;
    }
    save(
      split
        .filter(([key]) => parts[key] > 0)
        .map(([category]) => ({
          id: uid(),
          category,
          limit: parts[category],
          month,
        })),
      warn,
    );
  };

  return (
    <Step
      title="Ngân sách tháng"
      step={2}
      save={submit}
      ready={total > 0}
      skip={skip}
    >
      <Amount
        caption="Chi tối đa mỗi tháng"
        label="Chi tối đa mỗi tháng"
        value={total ? String(total) : ''}
        set={value => setParts(shareOut(Number(value)))}
      />
      <View style={s.presets}>
        {[5, 8, 10, 15].map(n => (
          <PillItem
            key={n}
            alone
            label={n + ' tr'}
            on={total === n * 1_000_000}
            onPress={() => setParts(shareOut(n * 1_000_000))}
          />
        ))}
      </View>
      <View style={s.section}>
        <Heading
          title="Chia theo danh mục"
          action="Tự chia"
          onPress={() => setParts(shareOut(total))}
        />
        <View style={s.rows}>
          {split.map(([key], i) => {
            const Glyph = categoryIcons[key];
            return (
              <View
                key={key}
                style={[
                  s.split,
                  i === 0 && s.first,
                  i === split.length - 1 && s.last,
                  { backgroundColor: colors.surfaceContainerLow },
                ]}
              >
                <View
                  style={[
                    s.splitIcon,
                    { backgroundColor: colors.secondaryContainer },
                  ]}
                >
                  <Glyph size={20} color={colors.onSecondaryContainer} />
                </View>
                <Text variant="bodyLarge" style={s.grow}>
                  {shortLabel(key)}
                </Text>
                <TextInput
                  value={parts[key] ? fmt(parts[key]) : ''}
                  onChangeText={text =>
                    setParts(p => ({ ...p, [key]: Number(digits(text)) }))
                  }
                  keyboardType="number-pad"
                  placeholder="0"
                  placeholderTextColor={colors.onSurface}
                  cursorColor={colors.primary}
                  selectionColor={colors.primaryContainer}
                  accessibilityLabel={'Ngân sách ' + shortLabel(key)}
                  style={[s.part, { color: colors.onSurface }]}
                />
                <Text variant="titleSmall">đ</Text>
              </View>
            );
          })}
        </View>
      </View>
      <SwitchRow title="Báo khi chi chạm 80%" value={warn} set={setWarn} />
    </Step>
  );
}

/** 00h · Sổ nợ (Bước 3/3). */
export function DebtStep({
  save,
  skip,
  paste,
}: {
  save: (draft: DebtDraft) => void;
  skip: () => void;
  paste: () => void;
}) {
  const [draft, setDraft] = useState<DebtDraft>({
    kind: 'lent',
    name: '',
    amount: '',
    due: '',
    note: '',
    remind: true,
  });
  const submit = () => {
    if (!draft.name.trim() || !Number(draft.amount)) {
      notify('Còn thiếu thông tin', 'Nhập tên người và số tiền.');
      return;
    }
    save(draft);
  };
  return (
    <Step
      title="Sổ nợ"
      step={3}
      save={submit}
      ready={Number(draft.amount) > 0}
      skip={skip}
    >
      <DebtFields
        sides={[
          ['lent', 'Cho vay'],
          ['debt', 'Đi vay'],
        ]}
        caption={draft.kind === 'lent' ? 'Số tiền cho vay' : 'Số tiền đi vay'}
        value={draft}
        set={part => setDraft(old => ({ ...old, ...part }))}
        paste={paste}
      />
    </Step>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  presets: { flexDirection: 'row', gap: 8 },
  section: { gap: 12 },
  rows: { gap: 2 },
  first: { borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  last: { borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  split: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 6,
    paddingLeft: 12,
    paddingRight: 16,
  },
  splitIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  part: {
    minWidth: 96,
    height: 48,
    padding: 0,
    paddingRight: 4,
    textAlign: 'right',
    fontFamily: 'sans-serif-medium',
    fontSize: 15,
  },
});
