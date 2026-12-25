import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BackArrow, Menu, X, type AppIcon } from '../icons/icons';
import { useWindowClass } from '../../../hooks/useWindowClass';
import { useAppTheme } from '../../../theme';
import { IconButton } from '../buttons/IconButton';
import { Text } from '../text/Text';

export type HeaderAction = {
  icon: AppIcon;
  label: string;
  onPress: () => void;
};

export function Header({
  title = '',
  back,
  menu: open,
  closing,
  actions = [],
  children,
}: {
  title?: string;
  back?: () => void;
  menu?: () => void;
  closing?: boolean;
  actions?: HeaderAction[];
  children?: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  const menu = useWindowClass() === 'compact' ? open : undefined;
  const button = (icon: AppIcon, label: string, onPress: () => void) => (
    <IconButton key={label} icon={icon} label={label} onPress={onPress} />
  );
  return (
    <View style={s.header}>
      {back
        ? button(closing ? X : BackArrow, closing ? 'Đóng' : 'Quay lại', back)
        : menu && button(Menu, 'Mở menu', menu)}
      <Text
        variant="headlineMedium"
        maxFontSizeMultiplier={1.3}
        adjustsFontSizeToFit
        minimumFontScale={0.75}
        accessibilityRole={title ? 'header' : undefined}
        numberOfLines={1}
        style={[s.title, !back && !menu && s.first, { color: colors.onSplash }]}
      >
        {title}
      </Text>
      {actions.map(a => button(a.icon, a.label, a.onPress))}
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  header: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 4,
  },
  title: { flex: 1 },
  first: { marginLeft: 12 },
});
