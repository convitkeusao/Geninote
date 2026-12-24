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
  logo,
  children,
}: {
  label: string;
  amount: number;
  /** Over the limit. */
  late?: boolean;
  /** The app's logo, large and cut off, in the corner. */
  logo?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <Card strong>
      {logo && (
        <View style={s.logo} pointerEvents="none">
          <Logo size={200} />
        </View>
      )}
      <View style={s.total}>
        <Note big>{label}</Note>
        <Amount
          text={money(amount)}
          unit={22}
          variant="displaySmall"
          late={late}
          maxFontSizeMultiplier={1.15}
          adjustsFontSizeToFit
        />
        {children}
      </View>
    </Card>
  );
}

/** A grey line in the card: "big" over the amount, else under it. */
export function Note({ big, children }: { big?: boolean; children: string }) {
  const { colors } = useAppTheme();
  return (
    <Text
      variant={big ? 'bodyLarge' : 'bodyMedium'}
      style={{ color: colors.onSplashMuted }}
    >
      {children}
    </Text>
  );
}

/** Over a part of a page. */
export function Heading({ title }: { title: string }) {
  const { colors } = useAppTheme();
  return (
    <Text
      variant="heading"
      accessibilityRole="header"
      style={[s.heading, { color: colors.onSplash }]}
    >
      {title}
    </Text>
  );
}

const s = StyleSheet.create({
  total: { gap: 8 },
  logo: { position: 'absolute', right: -48, bottom: -98 },
  heading: { marginTop: 16, marginHorizontal: 16 },
});
