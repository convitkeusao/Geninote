/** "Tài khoản": all the money, then how much is in cash and how much is electronic. */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Amount,
  Card,
  Header,
  PageScroll,
  Press,
  Dot,
  RoundIcon,
  Total,
  walletLook,
  Text,
} from '../../../components';
import { PenLine } from '../../../components/icons/icons';
import { Data, Wallet, balance, money, plain } from '../../../domain/domain';
import { componentSize, row, useAppTheme } from '../../../theme';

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
        <Card list>
          {wallets.map(({ w, look, left }) => (
            <Press
              key={w.id}
              accessibilityRole="button"
              accessibilityLabel={w.name + ', ' + money(left) + ', sửa số dư'}
              onPress={() => edit(w)}
              style={s.row}
            >
              <RoundIcon icon={look.icon} />
              <View style={s.words}>
                <Text variant="bodyLarge" numberOfLines={1}>
                  {w.name}
                </Text>
                <View style={s.left}>
                  {left > 0 && <Dot color={look.fill} />}
                  <Amount text={money(left)} variant="bodyMedium" />
                </View>
              </View>
              <PenLine size={24} color={colors.onSplash} />
            </Press>
          ))}
        </Card>
      </PageScroll>
    </>
  );
}

const s = StyleSheet.create({
  shares: { flexDirection: 'row', gap: 4, marginTop: 4 },
  // A small share is still a dot.
  share: { height: 8, minWidth: 8, borderRadius: 4 },
  row: {
    ...row,
    gap: 16,
    minHeight: componentSize.tallRow,
    paddingHorizontal: 16,
  },
  words: { flex: 1 },
  left: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
