import React, { useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Amount,
  Button,
  Card,
  FormScroll,
  KeyboardRoom,
  Logo,
  type Mark,
  Note,
  RoundIcon,
  walletLook,
  Text,
} from '../../../components';
import { fmt, money } from '../../../domain/domain';
import { useKeyboard } from '../../../hooks/useKeyboard';
import { useAppTheme } from '../../../theme';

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
      : { fontSize: 18, minWidth: amount.length > 6 ? 112 : 72 };
  const scale = amount.length > 9 ? 1 : 1.3;
  const color = Number(amount) ? colors.onSplash : colors.onSplashMuted;
  return (
    <Pressable
      accessible={false}
      onPress={() => input.current?.focus()}
      style={[
        s.field,
        {
          backgroundColor: colors.card,
          borderColor: focused ? colors.onSplash : colors.card,
        },
      ]}
    >
      <RoundIcon {...look} />
      <Text style={[s.name, { color: colors.onSplash }]}>{name}</Text>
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
        cursorColor={colors.primary}
        selectionColor={colors.selection}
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

/** 06 · Thiết lập tài khoản: what is in each account now, and the total as on Home. */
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
  const low = short || keyboard;
  const logo = low ? 148 : 240;
  return (
    <KeyboardRoom
      above={top}
      style={[s.grow, { backgroundColor: colors.splash }]}
    >
      <FormScroll contentStyle={[s.page, short && s.tight]}>
        <Card strong style={[s.total, { minHeight: low ? 120 : 240 }]}>
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              right: logo * -0.3,
              bottom: logo * -0.34,
            }}
          >
            <Logo size={logo} />
          </View>
          <Note>Tổng số dư</Note>
          <Amount
            text={money(Number(cash) + Number(online))}
            unit={22}
            style={s.sum}
            maxFontSizeMultiplier={1.15}
            adjustsFontSizeToFit
          />
        </Card>
        <View>
          <Text
            style={[s.title, { color: colors.onSplash }]}
            accessibilityRole="header"
          >
            Thiết lập tài khoản
          </Text>
          <Text style={[s.why, { color: colors.onSplashMuted }]}>
            Nhập số tiền bạn đang có
          </Text>
        </View>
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
          // Where the button of the sign-in page is, above the quiet one.
          { paddingBottom: keyboard ? 16 : bottom + (short ? 24 : 120) },
        ]}
      >
        <Button kind="strong" title="Hoàn tất" onPress={done} />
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
    gap: 24,
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  // A short phone shows both accounts above the button.
  tight: { gap: 16, paddingVertical: 8 },
  total: {
    marginHorizontal: 0,
    marginVertical: 0,
    gap: 4,
  },
  sum: { fontSize: 36, lineHeight: 44 },
  title: { marginBottom: 8, fontSize: 32, lineHeight: 40 },
  why: { fontSize: 18, lineHeight: 26 },
  wallets: { gap: 12 },
  field: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderRadius: 20,
    paddingLeft: 14,
    paddingRight: 18,
  },
  name: { flexShrink: 1, marginLeft: 16, fontSize: 18, lineHeight: 26 },
  amount: {
    flex: 1,
    height: 68,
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
    paddingHorizontal: 16,
  },
});
