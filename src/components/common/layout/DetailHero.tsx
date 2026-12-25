import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppTheme } from '../../../theme';
import { Amount } from '../text/Amount';
import type { Mark } from '../media/RoundIcon';
import { RoundIcon } from '../media/RoundIcon';
import { Text } from '../text/Text';

export function DetailHero({
  look,
  title,
  amount,
  late,
  children,
}: {
  look: Mark;
  title: string;
  amount: string;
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
        unit={24}
        late={late}
        variant="displayMedium"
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
