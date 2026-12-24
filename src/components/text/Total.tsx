import React from 'react';
import { StyleSheet, View } from 'react-native';
import { money } from '../../domain/domain';
import { useAppTheme } from '../../theme';
import { Card } from '../layout/Card';
import { Logo } from '../media/Logo';
import { Amount } from './Amount';
import { Text } from './Text';

/** The main amount of a page in the strong card, with a grey word above and what belongs to it below. */
export function Total({
  label,
  amount,
  late,
  bare,
  logo,
  children,
}: {
  label: string;
  amount: number;
  /** Over the limit. */
  late?: boolean;
  /** Without the card, in the middle of the page. */
  bare?: boolean;
  /** The app's logo, large and cut off, in the corner. */
  logo?: boolean;
  children?: React.ReactNode;
}) {
  const body = (
    <View style={[s.total, bare && s.bare]}>
      <Note>{label}</Note>
      <Amount
        text={money(amount)}
        unit={16}
        variant="headlineSmall"
        late={late}
        maxFontSizeMultiplier={1.15}
        adjustsFontSizeToFit
      />
      {children}
    </View>
  );
  if (bare) return body;
  return (
    <Card strong>
      {logo && (
        <View style={s.logo} pointerEvents="none">
          <Logo size={148} />
        </View>
      )}
      {body}
    </Card>
  );
}

/** The grey line under the amount. */
export function Note({ children }: { children: string }) {
  const { colors } = useAppTheme();
  return (
    <Text variant="bodyMedium" style={{ color: colors.onSplashMuted }}>
      {children}
    </Text>
  );
}

/** Over a part of a page. */
export function Heading({ title }: { title: string }) {
  const { colors } = useAppTheme();
  return (
    <Text
      variant="titleMedium"
      accessibilityRole="header"
      style={[s.heading, { color: colors.onSplash }]}
    >
      {title}
    </Text>
  );
}

const s = StyleSheet.create({
  total: { gap: 4 },
  bare: { alignItems: 'center', paddingVertical: 12 },
  logo: { position: 'absolute', right: -36, bottom: -76 },
  heading: { marginTop: 16, marginHorizontal: 16 },
});
