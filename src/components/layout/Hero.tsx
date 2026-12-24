import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppTheme } from '../../theme';
import { Amount } from '../text/Amount';
import type { Mark } from '../media/RoundIcon';
import { RoundIcon } from '../media/RoundIcon';
import { Text } from '../text/Text';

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
      <RoundIcon {...look} size={56} />
      <Text
        variant="bodyLarge"
        style={[s.title, { color: colors.onSplashMuted }]}
      >
        {title}
      </Text>
      <Amount
        text={amount}
        unit={16}
        late={late}
        variant="headlineSmall"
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
    paddingHorizontal: 16,
  },
  title: { marginTop: 8, textAlign: 'center' },
});
