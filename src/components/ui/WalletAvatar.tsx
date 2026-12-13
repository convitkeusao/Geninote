import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Bank,
  Car,
  Coins,
  Flight,
  Gift,
  GraduationCap,
  House,
  Laptop,
  Savings,
  Wallet as WalletIcon,
  type AppIcon,
} from '../icons/icons';
import { Wallet } from '../../domain/domain';
import { lightColors, oldGreys } from '../../theme/colors';
import { useAppTheme } from '../../theme';

/** The icon follows from what the wallet is for, so only the type is stored. */
export const walletIcons: Record<string, AppIcon> = {
  'Ngân hàng': Bank,
  'Ví điện tử': WalletIcon,
  'Du lịch': Flight,
  'Tiết kiệm': Savings,
  'Nhà cửa': House,
  'Học tập': GraduationCap,
  'Xe cộ': Car,
  'Quà tặng': Gift,
};
const allIcons: Record<string, AppIcon> = {
  ...walletIcons,
  'Tiền mặt': Coins,
  'Công nghệ': Laptop,
  // Goals made before they had an icon of their own.
  'Mục tiêu': Savings,
};
export const iconOf = (type: string) => allIcons[type] || Bank;

/** Wallets store the light colour; the roles give its match for dark mode. */
export const tones = [
  ['Xanh lá', 'primaryContainer', 'onPrimaryContainer', 'primary'],
  ['Xanh ngọc', 'tertiaryContainer', 'onTertiaryContainer', 'tertiary'],
  ['Xanh rêu', 'secondaryContainer', 'onSecondaryContainer', 'secondary'],
  ['Vàng', 'warningContainer', 'onWarningContainer', 'warning'],
  ['Hồng', 'errorContainer', 'onErrorContainer', 'error'],
  ['Xám', 'surfaceContainerHighest', 'onSurface', 'outline'],
] as const;
/** Wallets made before these colours: cash is green, the others teal. */
export const toneOf = (w: Pick<Wallet, 'color' | 'type'>) =>
  tones.find(([, fill]) => lightColors[fill] === w.color.toUpperCase()) ||
  (oldGreys.includes(w.color.toUpperCase()) && tones[5]) ||
  tones[w.type === 'Tiền mặt' ? 0 : 1];

export function WalletAvatar({
  wallet,
  size = 40,
}: {
  wallet: Pick<Wallet, 'color' | 'type'>;
  size?: number;
}) {
  const { colors } = useAppTheme();
  const [, fill, ink] = toneOf(wallet);
  return (
    <View
      style={[
        s.circle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: colors[fill],
        },
      ]}
    >
      {React.createElement(iconOf(wallet.type), {
        size: Math.round(size * 0.55),
        color: colors[ink],
      })}
    </View>
  );
}

export type Tone = (typeof tones)[number];

const s = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center' },
});
