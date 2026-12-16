/** Figma "14 · Chuyển tiền". Also pays debts, collects loans and saves for goals. */
import React, { useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { choose, notify, pick } from '../../../components/overlays/Overlays';
import {
  ChevronDown,
  ChevronRight,
  EditNote,
  EventDay,
  SwapVert,
} from '../../../components/icons/icons';
import { Empty } from '../../../components/ui/Empty';
import { FormScroll } from '../../../components/ui/FormScroll';
import { KeyboardRoom } from '../../../components/ui/KeyboardRoom';
import { PageHeader } from '../../../components/ui/PageHeader';
import { Amount } from '../../../components/ui/Amount';
import { PillItem } from '../../../components/ui/Pill';
import { RowInput } from '../../../components/ui/formRows';
import { PageFooter } from '../../../components/ui/PageFooter';
import { WalletAvatar } from '../../../components/ui/WalletAvatar';
import {
  Data,
  Wallet,
  balance,
  day,
  dayName,
  money,
  pretty,
} from '../../../domain/domain';
import { transferBetweenWallets } from '../../../domain/finance';
import { useAppTheme } from '../../../theme';
import { useUnsaved } from '../../../hooks/unsaved';

const presets: [string, number][] = [
  ['100k', 100_000],
  ['200k', 200_000],
  ['500k', 500_000],
];

function WalletCard({
  label,
  wallet,
  amount,
  onPress,
}: {
  label: string;
  wallet: Wallet;
  amount: number;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();
  const muted = { color: colors.onSurfaceVariant };
  return (
    <TouchableRipple
      borderless
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label + ', ' + wallet.name + ', ' + money(amount)}
      style={[s.card, { backgroundColor: colors.surfaceContainerLow }]}
    >
      <View style={s.cardBody}>
        <WalletAvatar wallet={wallet} />
        <View style={s.grow}>
          <Text variant="bodySmall" style={muted}>
            {label}
          </Text>
          <Text variant="titleMedium" numberOfLines={1}>
            {wallet.name}
          </Text>
        </View>
        <Text variant="bodyMedium" style={muted}>
          {money(amount)}
        </Text>
        <ChevronDown size={24} color={colors.onSurfaceVariant} />
      </View>
    </TouchableRipple>
  );
}

export default function Transfer({
  data,
  save,
  back,
  source,
  target,
}: {
  data: Data;
  save: (data: Data) => void;
  back: () => void;
  /** Wallets to fill in, such as the debt being paid or the loan coming back. */
  source?: string;
  target?: string;
}) {
  const { colors } = useAppTheme();
  const { top } = useSafeAreaInsets();
  const ordinary = (except?: string) =>
    (
      data.wallets.find(w => !w.kind && w.id !== except) ||
      data.wallets.find(w => w.id !== except)
    )?.id || '';
  const [from, setFrom] = useState(() => source || ordinary(target));
  const [to, setTo] = useState(() => target || ordinary(from));
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(day());
  useUnsaved(from, to, amount, note, date);
  const giver = data.wallets.find(w => w.id === from);
  const receiver = data.wallets.find(w => w.id === to);
  if (!giver || !receiver)
    return (
      <>
        <PageHeader title="Chuyển tiền" back={back} />
        <Empty
          title="Cần ít nhất hai ví"
          hint="Thêm một ví nữa trong mục Ví của tôi để chuyển tiền."
        />
      </>
    );
  const action =
    receiver.kind === 'debt'
      ? 'Trả nợ'
      : giver.kind === 'lent'
      ? 'Thu nợ'
      : receiver.kind === 'goal'
      ? 'Để dành'
      : 'Chuyển tiền';
  const n = Number(amount);
  // All there is to give, but never more than is owed.
  const most = Math.min(
    giver.kind === 'debt' ? Infinity : balance(data, giver),
    receiver.kind === 'debt' ? -balance(data, receiver) : Infinity,
  );
  const all = Number.isFinite(most) ? most : 0;
  const quick = presets.some(([, value]) => value === n);
  const swap = () => {
    setFrom(to);
    setTo(from);
  };
  const chooseWallet = (title: string, value: string, set: typeof setFrom) =>
    choose({
      title,
      items: data.wallets.map(wallet => ({
        value: wallet.id,
        title: wallet.name,
        detail: money(balance(data, wallet)),
      })),
      value,
      // Picking the wallet on the other side trades places with it.
      set: id => (id === from || id === to ? id !== value && swap() : set(id)),
    });
  function submit() {
    Keyboard.dismiss();
    if (!n) return notify('Nhập số tiền lớn hơn 0');
    if (giver!.kind !== 'debt' && balance(data, giver!) < n)
      return notify('Không đủ số dư');
    try {
      save(transferBetweenWallets(data, from, to, n, note.trim(), date));
    } catch (error) {
      notify(
        'Chưa chuyển được',
        error instanceof Error ? error.message : 'Kiểm tra số tiền.',
      );
    }
  }
  const near = dayName(date);
  return (
    <KeyboardRoom above={top} style={s.grow}>
      <PageHeader title={action} back={back} />
      <FormScroll contentStyle={s.form}>
        <View style={s.cards}>
          <WalletCard
            label="Từ ví"
            wallet={giver}
            amount={balance(data, giver)}
            onPress={() => chooseWallet('Từ ví', from, setFrom)}
          />
          <WalletCard
            label="Đến ví"
            wallet={receiver}
            amount={balance(data, receiver)}
            onPress={() => chooseWallet('Đến ví', to, setTo)}
          />
          <TouchableRipple
            borderless
            onPress={swap}
            hitSlop={4}
            accessibilityRole="button"
            accessibilityLabel="Đổi chiều"
            style={[
              s.swap,
              {
                backgroundColor: colors.secondaryContainer,
                borderColor: colors.surface,
              },
            ]}
          >
            <SwapVert size={22} color={colors.onSecondaryContainer} />
          </TouchableRipple>
        </View>
        <Amount
          caption="Số tiền"
          label="Số tiền"
          value={amount}
          set={setAmount}
        />
        <View style={s.quick}>
          {presets.map(([label, value]) => (
            <PillItem
              key={label}
              alone
              label={label}
              on={n === value}
              onPress={() => setAmount(String(value))}
            />
          ))}
          <PillItem
            alone
            label="Tất cả"
            on={!!all && n === all && !quick}
            onPress={() => setAmount(all ? String(all) : '')}
          />
        </View>
        <View
          style={[s.details, { backgroundColor: colors.surfaceContainerLow }]}
        >
          <TouchableRipple
            onPress={() => pick(date, setDate)}
            accessibilityRole="button"
            accessibilityLabel={'Ngày, ' + near}
          >
            <View style={s.detail}>
              <EventDay size={22} color={colors.onSurfaceVariant} />
              <Text variant="bodyLarge" style={s.grow}>
                {near.startsWith('Hôm')
                  ? near + ', ' + pretty(date.slice(5))
                  : near}
              </Text>
              <ChevronRight size={22} color={colors.onSurfaceVariant} />
            </View>
          </TouchableRipple>
          <View style={s.detail}>
            <EditNote size={22} color={colors.onSurfaceVariant} />
            <RowInput value={note} set={setNote} placeholder="Thêm ghi chú" />
          </View>
        </View>
      </FormScroll>
      <PageFooter
        title={
          n
            ? (action === 'Chuyển tiền' ? 'Chuyển' : action) + ' ' + money(n)
            : action
        }
        onPress={submit}
        ready={n > 0}
      />
    </KeyboardRoom>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  form: {
    gap: 20,
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  cards: { gap: 10 },
  card: { borderRadius: 16 },
  cardBody: {
    height: 80,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingLeft: 16,
    paddingRight: 12,
  },
  // Sits on the gap between the two cards.
  swap: {
    position: 'absolute',
    top: 63,
    right: 56,
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quick: { flexDirection: 'row', gap: 8 },
  details: { borderRadius: 16, paddingVertical: 4, overflow: 'hidden' },
  detail: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingLeft: 16,
    paddingRight: 12,
  },
});
