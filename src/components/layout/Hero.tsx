import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { useAppTheme } from '../../theme';
import { Amount } from '../text/Amount';
import type { Mark } from '../media/RoundIcon';
import { RoundIcon } from '../media/RoundIcon';

/** The top of a detail page: an icon, a name and the amount, all in the middle. */
export function Hero({
  look,
  title,
  amount,
  late,
  children,
}: {
  look: Mark;
  title: string;
  amount: string;
  /** Over the limit. */
  late?: boolean;
  children?: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={s.top}>
      <RoundIcon {...look} size={64} />
      <Text
        variant="bodyLarge"
        style={[s.title, { color: colors.onSplashMuted }]}
      >
        {title}
      </Text>
      <Amount
        text={amount}
        unit={22}
        late={late}
        variant="displaySmall"
        adjustsFontSizeToFit
      />
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  top: {
    alignItems: 'center',
    gap: 4,
    paddingTop: 16,
    paddingBottom: 24,
    paddingHorizontal: 24,
  },
  title: { marginTop: 12, textAlign: 'center' },
});
