import React, { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Bank,
  Coins,
  Wallet,
  type AppIcon,
} from '../../../components/icons/icons';
import { FormScroll } from '../../../components/ui/FormScroll';
import { KeyboardRoom } from '../../../components/ui/KeyboardRoom';
import { Shape, type ShapeName } from '../../../components/ui/shapes';
import { fmt, money } from '../../../domain/domain';
import { useAppTheme } from '../../../theme';

/** A shape with an icon, standing still (00d). */
function Mark({
  shape,
  size,
  icon: Glyph,
  iconSize,
  fill,
  ink,
}: {
  shape: ShapeName;
  size: number;
  icon: AppIcon;
  iconSize: number;
  fill: string;
  ink: string;
}) {
  return (
    <View style={{ width: size, height: size }}>
      <Shape name={shape} size={size} color={fill} />
      <View style={s.middle}>
        <Glyph size={iconSize} color={ink} />
      </View>
    </View>
  );
}

/** One wallet on "Tạo ví": its mark, its name and what is in it. */
function WalletRow({
  mark,
  name,
  amount,
  setAmount,
  first,
}: {
  mark: React.ReactNode;
  name: string;
  amount: string;
  setAmount: (amount: string) => void;
  first?: boolean;
}) {
  const { colors } = useAppTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View
      style={[
        s.wallet,
        first ? s.walletFirst : s.walletLast,
        { backgroundColor: colors.surfaceContainerLow },
      ]}
    >
      <View style={s.walletHead}>
        {mark}
        <Text variant="titleMedium" style={s.grow}>
          {name}
        </Text>
      </View>
      <View
        style={[
          s.money,
          {
            backgroundColor: colors.surfaceContainerHighest,
            // Always 2dp wide, so focusing does not move the text.
            borderColor: focused
              ? colors.primary
              : colors.surfaceContainerHighest,
          },
        ]}
      >
        <TextInput
          value={amount ? fmt(Number(amount)) : ''}
          onChangeText={text => setAmount(text.replace(/\D/g, '').slice(0, 15))}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          keyboardType="number-pad"
          placeholder="0"
          placeholderTextColor={colors.onSurfaceVariant}
          cursorColor={colors.primary}
          selectionColor={colors.primaryContainer}
          accessibilityLabel={'Số dư ' + name}
          style={[s.moneyText, { color: colors.onSurface }]}
        />
        <Text style={[s.currency, { color: colors.onSurfaceVariant }]}>đ</Text>
      </View>
    </View>
  );
}

/** 00d · Tạo ví: what is in each wallet now. */
export function CreateWallet({
  cash,
  setCash,
  online,
  setOnline,
  done,
}: {
  cash: string;
  setCash: (value: string) => void;
  online: string;
  setOnline: (value: string) => void;
  done: () => void;
}) {
  const { colors } = useAppTheme();
  const { top, bottom } = useSafeAreaInsets();
  return (
    <View style={[s.grow, { backgroundColor: colors.surface }]}>
      {/* The form and the total make room; the button stays under the keyboard. */}
      <KeyboardRoom above={top} style={s.grow}>
        <FormScroll contentStyle={s.create}>
          <View style={s.createHead}>
            <Mark
              shape="Cookie"
              size={72}
              icon={Wallet}
              iconSize={36}
              fill={colors.primaryContainer}
              ink={colors.onPrimaryContainer}
            />
            <Text variant="headlineMedium" style={s.bold}>
              {'Thiết lập ví\nchứa tiền của bạn:'}
            </Text>
          </View>
          <View style={s.wallets}>
            <WalletRow
              first
              name="Tiền mặt"
              amount={cash}
              setAmount={setCash}
              mark={
                <Mark
                  shape="Cookie"
                  size={44}
                  icon={Coins}
                  iconSize={24}
                  fill={colors.primaryContainer}
                  ink={colors.onPrimaryContainer}
                />
              }
            />
            <WalletRow
              name="Tài khoản online"
              amount={online}
              setAmount={setOnline}
              mark={
                <Mark
                  shape="Clover"
                  size={44}
                  icon={Bank}
                  iconSize={24}
                  fill={colors.tertiaryContainer}
                  ink={colors.onTertiaryContainer}
                />
              }
            />
          </View>
        </FormScroll>
        <View style={s.total}>
          <Text variant="bodyLarge" style={{ color: colors.onSurfaceVariant }}>
            Tổng số dư
          </Text>
          <Text
            variant="titleLarge"
            numberOfLines={1}
            adjustsFontSizeToFit
            style={[s.totalAmount, { color: colors.primary }]}
          >
            {money(Number(cash) + Number(online))}
          </Text>
        </View>
      </KeyboardRoom>
      <View style={[s.createFooter, { paddingBottom: bottom + 16 }]}>
        <Button
          mode="contained"
          onPress={done}
          contentStyle={s.big}
          labelStyle={s.label}
          children="Hoàn tất"
        />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  // M3/headline/medium-bold in the Figma file.
  bold: { fontWeight: '700' },
  middle: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  big: { height: 56 },
  // M3/title/medium, as the Figma buttons use.
  label: { fontSize: 16, lineHeight: 24, letterSpacing: 0.15 },
  create: {
    gap: 20,
    paddingTop: 16,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  createHead: { gap: 16 },
  total: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingTop: 8,
    paddingHorizontal: 28,
    paddingBottom: 16,
  },
  totalAmount: { flex: 1, textAlign: 'right' },
  wallets: { gap: 2 },
  wallet: { gap: 12, padding: 16, borderRadius: 6 },
  walletFirst: { borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  walletLast: { borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  walletHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  money: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 14,
  },
  moneyText: {
    flex: 1,
    height: 48,
    padding: 0,
    textAlign: 'right',
    fontFamily: 'sans-serif-medium',
    fontSize: 20,
  },
  currency: { fontFamily: 'sans-serif-medium', fontSize: 18, lineHeight: 24 },
  createFooter: { paddingHorizontal: 24 },
});
