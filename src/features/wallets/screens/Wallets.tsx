/** Figma row "Ví": 11 Ví của tôi, 13 Tạo ví mới and 15 Lịch sử chuyển tiền. */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Text, TouchableRipple } from 'react-native-paper';
import {
  ChevronRight,
  Plus,
  HistoryIcon,
  SyncAlt,
} from '../../../components/icons/icons';
import { Data, Wallet, balance, money } from '../../../domain/domain';
import { buttonIcon } from '../../../components/ui/buttonIcon';
import { PageHeader } from '../../../components/ui/PageHeader';
import { useAppTheme } from '../../../theme';
import { WalletAvatar } from '../../../components/ui/WalletAvatar';

/** 11 · Ví của tôi */
export function Wallets({
  d,
  back,
  history,
  transfer,
  open,
  add,
}: {
  d: Data;
  back: () => void;
  history: () => void;
  transfer: () => void;
  open: (wallet: Wallet) => void;
  add: () => void;
}) {
  const { colors } = useAppTheme();
  const wallets = d.wallets.filter(w => !w.kind);
  return (
    <View>
      <PageHeader
        title="Ví của tôi"
        back={back}
        actions={[
          { icon: HistoryIcon, label: 'Lịch sử chuyển tiền', onPress: history },
        ]}
      />
      <View style={s.content}>
        <View
          style={[s.total, { backgroundColor: colors.surfaceContainerHigh }]}
        >
          <Text variant="bodyMedium">Tổng số dư</Text>
          <Text variant="headlineLarge" numberOfLines={1} adjustsFontSizeToFit>
            {money(wallets.reduce((n, w) => n + balance(d, w), 0))}
          </Text>
          <Button
            mode="contained-tonal"
            icon={buttonIcon(SyncAlt)}
            onPress={transfer}
            style={s.transfer}
            children="Chuyển tiền"
          />
        </View>
        <View style={s.heading}>
          <Text variant="titleMedium" style={s.grow}>
            Các ví
          </Text>
          <Text
            variant="titleSmall"
            style={[s.count, { color: colors.onSurfaceVariant }]}
          >
            {wallets.length + ' ví'}
          </Text>
        </View>
        <View style={[s.list, { backgroundColor: colors.surfaceContainerLow }]}>
          {wallets.map(w => (
            <TouchableRipple
              key={w.id}
              onPress={() => open(w)}
              accessibilityLabel={w.name + ', ' + money(balance(d, w))}
            >
              <View style={s.row}>
                <WalletAvatar wallet={w} />
                <View style={s.grow}>
                  <Text variant="bodyLarge" numberOfLines={1}>
                    {w.name}
                  </Text>
                  {w.type !== w.name && (
                    <Text
                      variant="bodySmall"
                      numberOfLines={1}
                      style={{ color: colors.onSurfaceVariant }}
                    >
                      {w.type}
                    </Text>
                  )}
                </View>
                <Text variant="labelLarge">{money(balance(d, w))}</Text>
                <ChevronRight size={24} color={colors.onSurfaceVariant} />
              </View>
            </TouchableRipple>
          ))}
          <TouchableRipple onPress={add} accessibilityLabel="Tạo ví mới">
            <View style={s.row}>
              <View
                style={[
                  s.circle,
                  s.addCircle,
                  { borderColor: colors.outlineVariant },
                ]}
              >
                <Plus size={22} color={colors.primary} />
              </View>
              <Text variant="bodyLarge" style={{ color: colors.primary }}>
                Tạo ví mới
              </Text>
            </View>
          </TouchableRipple>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  circle: { alignItems: 'center', justifyContent: 'center' },
  content: { gap: 16, paddingTop: 16, paddingHorizontal: 16 },
  total: {
    gap: 4,
    borderRadius: 16,
    paddingTop: 16,
    paddingLeft: 16,
    paddingRight: 12,
    paddingBottom: 12,
  },
  transfer: { alignSelf: 'flex-end', marginTop: 8 },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 8,
    paddingHorizontal: 8,
  },
  // Android cuts the last word off when the box is only as wide as the text.
  count: { minWidth: 64, textAlign: 'right' },
  list: { borderRadius: 16, paddingVertical: 4, overflow: 'hidden' },
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingLeft: 16,
    paddingRight: 12,
    paddingVertical: 12,
  },
  addCircle: { width: 40, height: 40, borderRadius: 20, borderWidth: 1.5 },
});
