import React, { useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Button,
  FormScroll,
  KeyboardRoom,
  type Mark,
  RoundIcon,
  Total,
  walletLook,
} from '../../../components';
import { fmt } from '../../../domain/domain';
import { useKeyboard } from '../../../hooks/useKeyboard';
import { useAppTheme } from '../../../theme';
import { shade } from '../../../theme/colors';

/** One wallet: its icon, its name and what is in it. A tap anywhere starts typing. */
function WalletField({
  look,
  name,
  amount,
  setAmount,
}: {
  look: Mark;
  name: string;
  amount: string;
  setAmount: (amount: string) => void;
}) {
  const { colors } = useAppTheme();
  const [focused, setFocused] = useState(false);
  const input = useRef<TextInput>(null);
  // The name keeps to one line until the amount needs its room.
  const size =
    amount.length > 12
      ? { fontSize: 14, minWidth: 150 }
      : amount.length > 9
      ? { fontSize: 16, minWidth: 128 }
      : { fontSize: 20, minWidth: 112 };
  const scale = amount.length > 9 ? 1 : 1.3;
  const color = Number(amount) ? colors.onSplash : colors.onSplashMuted;
  return (
    <Pressable
      accessible={false}
      onPress={() => input.current?.focus()}
      style={[
        s.field,
        shade,
        { backgroundColor: colors.card },
        focused
          ? [s.focused, { borderColor: colors.onSplash }]
          : { borderColor: 'transparent' },
      ]}
    >
      <RoundIcon {...look} />
      <Text variant="bodyLarge" style={[s.name, { color: colors.onSplash }]}>
        {name}
      </Text>
      <TextInput
        ref={input}
        value={amount ? fmt(Number(amount)) : ''}
        onChangeText={text => setAmount(text.replace(/\D/g, '').slice(0, 15))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        keyboardType="number-pad"
        maxFontSizeMultiplier={scale}
        placeholder="0"
        placeholderTextColor={colors.onSplashMuted}
        cursorColor={colors.onSplash}
        selectionColor={colors.splashField}
        accessibilityLabel={'Số dư ' + name}
        style={[s.amount, size, { color }]}
      />
      <Text
        maxFontSizeMultiplier={scale}
        style={[s.currency, { color, fontSize: size.fontSize }]}
      >
        đ
      </Text>
    </Pressable>
  );
}

/** 06 · Thiết lập tài khoản: what is in each account now, on the ground of the pages before it. */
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
  // The button moves down to it.
  const keyboard = useKeyboard();
  const short = useWindowDimensions().height < 720;
  return (
    <KeyboardRoom
      above={top}
      style={[s.grow, { backgroundColor: colors.splash }]}
    >
      <FormScroll contentStyle={s.page}>
        <Text
          variant="headlineLarge"
          style={[s.title, { color: colors.onSplash }]}
          accessibilityRole="header"
        >
          Thiết lập tài khoản
        </Text>
        <Total bare label="Tổng số dư" amount={Number(cash) + Number(online)} />
        <View style={s.wallets}>
          <WalletField
            look={walletLook('Tiền mặt')}
            name="Tiền mặt"
            amount={cash}
            setAmount={setCash}
          />
          <WalletField
            look={walletLook('Ngân hàng')}
            name="Tiền điện tử"
            amount={online}
            setAmount={setOnline}
          />
        </View>
      </FormScroll>
      <View
        style={[
          s.footer,
          // Where the button of the sign-in page is, above its two lines.
          { paddingBottom: keyboard ? 16 : bottom + (short ? 96 : 156) },
        ]}
      >
        <Button title="Hoàn tất" onPress={done} />
      </View>
    </KeyboardRoom>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  page: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 528,
    alignSelf: 'center',
    justifyContent: 'center',
    gap: 24,
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  title: { textAlign: 'center' },
  wallets: { gap: 12 },
  field: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 24,
    paddingLeft: 13,
    paddingRight: 19,
  },
  // One dp less inside for the thicker line, so nothing moves.
  focused: { borderWidth: 2, paddingLeft: 12, paddingRight: 18 },
  name: { flexShrink: 1, marginLeft: 16 },
  amount: {
    flex: 1,
    height: 56,
    padding: 0,
    textAlign: 'right',
    fontFamily: 'sans-serif-medium',
  },
  currency: { fontFamily: 'sans-serif-medium', marginLeft: 4 },
  footer: {
    width: '100%',
    maxWidth: 528,
    alignSelf: 'center',
    paddingTop: 8,
    paddingHorizontal: 24,
  },
});
