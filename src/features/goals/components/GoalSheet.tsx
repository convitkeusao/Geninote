import React, { useState } from 'react';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { Button, Text, TouchableRipple } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronDown } from '../../../components/icons/icons';
import {
  Data,
  Wallet,
  balance,
  money,
  shortMoney,
} from '../../../domain/domain';
import { transferBetweenWallets } from '../../../domain/finance';
import { choose, notify } from '../../../components/overlays/Overlays';
import { KeyboardRoom } from '../../../components/ui/KeyboardRoom';
import { Amount } from '../../../components/ui/Amount';
import { Pill, PillItem } from '../../../components/ui/Pill';
import { WalletAvatar } from '../../../components/ui/WalletAvatar';
import { scrim } from '../../../theme/colors';
import Rise from '../../../components/overlays/Rise';
import { useAppTheme } from '../../../theme';
import { goalPlan } from '../utils/goalPlan';

export type GoalSide = 'save' | 'take';

/** 19e · Để dành / Rút ra: a sheet over the details. */
export function GoalSheet({
  data,
  goal,
  today,
  start,
  close,
  save,
}: {
  data: Data;
  goal: Wallet;
  today: string;
  start: GoalSide;
  close: () => void;
  save: (data: Data, message: string) => void;
}) {
  const { colors } = useAppTheme();
  const { bottom } = useSafeAreaInsets();
  const { saved, missing, monthly } = goalPlan(data, goal, today);
  const wallets = data.wallets.filter(w => !w.kind);
  const suggested = (side: GoalSide) =>
    side === 'save' && monthly ? String(monthly) : '';
  const [side, setSide] = useState(start);
  const [amount, setAmount] = useState(suggested(start));
  const [walletId, setWalletId] = useState(
    // Begin with the wallet that has the most in it.
    () =>
      [...wallets].sort((a, b) => balance(data, b) - balance(data, a))[0]?.id,
  );
  const wallet = wallets.find(w => w.id === walletId) ?? wallets[0];
  const putting = side === 'save';
  const n = Number(amount);
  const all = putting ? missing : Math.max(0, saved);
  const third =
    putting && monthly && ![200_000, 500_000].includes(monthly)
      ? monthly
      : 1_000_000;
  const presets = [200_000, 500_000, third];
  const verb = putting ? 'Để dành' : 'Rút ra';
  const submit = () => {
    Keyboard.dismiss();
    if (!n) return notify('Nhập số tiền lớn hơn 0');
    if (n > (putting ? balance(data, wallet) : saved))
      return notify(
        putting ? wallet.name + ' không đủ tiền' : 'Chưa để dành đủ số này',
      );
    try {
      save(
        putting
          ? transferBetweenWallets(data, wallet.id, goal.id, n, '')
          : transferBetweenWallets(data, goal.id, wallet.id, n, ''),
        putting && missing > 0 && n >= missing
          ? 'Đã đạt mục tiêu ' + goal.name + '!'
          : (putting ? 'Đã để dành ' : 'Đã rút ra ') + money(n),
      );
    } catch (error) {
      notify('Chưa lưu được', error instanceof Error ? error.message : '');
    }
  };
  return (
    <View style={StyleSheet.absoluteFill} accessibilityViewIsModal>
      <Rise from={0} style={StyleSheet.absoluteFill}>
        <Pressable
          style={[StyleSheet.absoluteFill, s.scrim]}
          accessibilityLabel="Đóng"
          onPress={close}
        />
      </Rise>
      <KeyboardRoom style={s.sheetRoom}>
        <Rise from={48}>
          <View
            style={[
              s.sheet,
              {
                backgroundColor: colors.surfaceContainerHigh,
                paddingBottom: bottom + 8,
              },
            ]}
          >
            <View
              style={[s.handle, { backgroundColor: colors.onSurfaceVariant }]}
            />
            <Pill
              raised
              items={[
                ['save', 'Để dành'],
                ['take', 'Rút ra'],
              ]}
              value={side}
              set={next => {
                setSide(next);
                setAmount(suggested(next));
              }}
            />
            <Amount
              caption="Số tiền"
              label="Số tiền"
              value={amount}
              set={setAmount}
            />
            <View style={s.buttons}>
              {presets.map(value => (
                <PillItem
                  key={value}
                  alone
                  raised
                  label={shortMoney(value).replace(' ', '')}
                  on={n === value}
                  onPress={() => setAmount(String(value))}
                />
              ))}
              {all > 0 && (
                <PillItem
                  alone
                  raised
                  label={putting ? 'Đủ mục tiêu' : 'Tất cả'}
                  on={n === all && !presets.includes(n)}
                  onPress={() => setAmount(String(all))}
                />
              )}
            </View>
            <TouchableRipple
              borderless
              onPress={() =>
                choose({
                  title: putting ? 'Lấy từ ví' : 'Chuyển về ví',
                  value: wallet.id,
                  items: wallets.map(w => ({
                    value: w.id,
                    title: w.name,
                    detail: money(balance(data, w)),
                  })),
                  set: setWalletId,
                })
              }
              accessibilityRole="button"
              accessibilityLabel={
                (putting ? 'Lấy từ ví ' : 'Chuyển về ví ') + wallet.name
              }
              style={[
                s.wallet,
                { backgroundColor: colors.surfaceContainerHighest },
              ]}
            >
              <View style={s.walletBody}>
                <WalletAvatar wallet={wallet} size={36} />
                <View style={s.grow}>
                  <Text
                    variant="bodySmall"
                    style={{ color: colors.onSurfaceVariant }}
                  >
                    {putting ? 'Lấy từ ví' : 'Chuyển về ví'}
                  </Text>
                  <Text variant="bodyLarge" numberOfLines={1}>
                    {wallet.name + ' · ' + money(balance(data, wallet))}
                  </Text>
                </View>
                <ChevronDown size={24} color={colors.onSurfaceVariant} />
              </View>
            </TouchableRipple>
            <Button
              mode="contained"
              disabled={!n}
              onPress={submit}
              contentStyle={s.big}
              labelStyle={s.label}
              children={verb + (n ? ' ' + money(n) : '')}
            />
          </View>
        </Rise>
      </KeyboardRoom>
    </View>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  buttons: { flexDirection: 'row', gap: 8 },
  big: { height: 56 },
  label: { fontSize: 16, lineHeight: 24, letterSpacing: 0.15 },
  scrim: { backgroundColor: scrim },
  sheetRoom: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    gap: 16,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 12,
    paddingHorizontal: 24,
  },
  handle: {
    width: 32,
    height: 4,
    borderRadius: 2,
    opacity: 0.4,
    alignSelf: 'center',
  },
  wallet: { borderRadius: 16 },
  walletBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingLeft: 16,
    paddingRight: 12,
    paddingVertical: 12,
  },
});
