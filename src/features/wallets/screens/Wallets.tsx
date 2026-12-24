/** "Tài khoản": all the money, then how much is in cash and how much is electronic. */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import {
  Amount,
  Card,
  Header,
  PageScroll,
  Rise,
  Dot,
  RoundIcon,
  Total,
  walletLook,
} from '../../../components';
import { PenLine } from '../../../components/icons/icons';
import { Data, Wallet, balance, money, plain } from '../../../domain/domain';
import { useAppTheme } from '../../../theme';

export function Wallets({
  d,
  back,
  edit,
}: {
  d: Data;
  back: () => void;
  edit: (wallet: Wallet) => void;
}) {
  const { colors } = useAppTheme();
  const wallets = plain(d).map(w => ({
    w,
    look: walletLook(w.type),
    left: balance(d, w),
  }));
  const total = wallets.reduce((n, x) => n + x.left, 0);
  return (
    <>
      <Header title="Tài khoản" back={back} />
      <PageScroll>
        <Total label="Tổng số dư" amount={total}>
          {total > 0 && (
            <View style={s.shares}>
              {wallets
                .filter(x => x.left > 0)
                .map(({ w, look, left }) => (
                  <View
                    key={w.id}
                    style={[
                      s.share,
                      { flex: left, backgroundColor: look.fill },
                    ]}
                  />
                ))}
            </View>
          )}
        </Total>
        {wallets.map(({ w, look, left }, i) => (
          <Rise key={w.id} delay={Math.min(i, 6) * 40}>
            <Card
              label={w.name + ', ' + money(left) + ', sửa số dư'}
              onPress={() => edit(w)}
            >
              <View style={s.row}>
                <RoundIcon {...look} size={56} />
                <View style={s.words}>
                  <View style={s.name}>
                    {left > 0 && <Dot color={look.fill} />}
                    <Text
                      variant="bodyLarge"
                      numberOfLines={1}
                      style={{ color: colors.onSplashMuted }}
                    >
                      {w.name}
                    </Text>
                  </View>
                  <Amount
                    text={money(left)}
                    unit={16}
                    adjustsFontSizeToFit
                    maxFontSizeMultiplier={1.3}
                    style={s.amount}
                  />
                </View>
                <PenLine size={24} color={colors.onSplash} />
              </View>
            </Card>
          </Rise>
        ))}
      </PageScroll>
    </>
  );
}

const s = StyleSheet.create({
  shares: { flexDirection: 'row', gap: 4, marginTop: 4 },
  // A small share is still a dot.
  share: { height: 10, minWidth: 10, borderRadius: 5 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  words: { flex: 1 },
  name: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  amount: { fontSize: 24, lineHeight: 32, fontFamily: 'sans-serif' },
});
