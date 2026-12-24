import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { BackArrow, Menu, X, type AppIcon } from '../icons/icons';
import { useAppTheme } from '../../theme';
import { IconButton } from '../buttons/IconButton';

export type HeaderAction = {
  icon: AppIcon;
  label: string;
  onPress: () => void;
};

/** The header of a page on the white or black ground. */
export function Header({
  title = '',
  back,
  menu,
  closing,
  actions = [],
  children,
}: {
  /** Left out when the page says at once what it is. */
  title?: string;
  back?: () => void;
  /** On a tab, in place of the way back. */
  menu?: () => void;
  /** A form: leaving it drops what was typed. */
  closing?: boolean;
  actions?: HeaderAction[];
  /** At the end, such as a picture. */
  children?: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  const button = (icon: AppIcon, label: string, onPress: () => void) => (
    <IconButton
      key={label}
      icon={icon}
      label={label}
      onPress={onPress}
      size={28}
    />
  );
  return (
    <View style={s.header}>
      {back
        ? button(closing ? X : BackArrow, closing ? 'Đóng' : 'Quay lại', back)
        : menu && button(Menu, 'Mở menu', menu)}
      <Text
        variant="titleLarge"
        maxFontSizeMultiplier={1.3}
        adjustsFontSizeToFit
        minimumFontScale={0.75}
        accessibilityRole={title ? 'header' : undefined}
        numberOfLines={1}
        style={[s.title, { color: colors.onSplash }]}
      >
        {title}
      </Text>
      {actions.map(a => button(a.icon, a.label, a.onPress))}
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  // As on the tabs, so the title stays put.
  header: {
    minHeight: 64,
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
  },
  title: {
    flex: 1,
    fontSize: 26,
    lineHeight: 36,
    fontFamily: 'sans-serif-medium',
  },
});
