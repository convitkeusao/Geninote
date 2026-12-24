import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BackArrow, Menu, X, type AppIcon } from '../icons/icons';
import { useWindowClass } from '../../hooks/useWindowClass';
import { useAppTheme } from '../../theme';
import { IconButton } from '../buttons/IconButton';
import { Text } from '../text/Text';

export type HeaderAction = {
  icon: AppIcon;
  label: string;
  onPress: () => void;
};

/** The header of a page on the white or black ground. */
export function Header({
  title = '',
  back,
  menu: open,
  closing,
  actions = [],
  children,
}: {
  /** Left out when the page says at once what it is. */
  title?: string;
  back?: () => void;
  /** On a tab, in place of the way back; a wide window has it beside the page. */
  menu?: () => void;
  /** A form: leaving it drops what was typed. */
  closing?: boolean;
  actions?: HeaderAction[];
  /** At the end, such as a picture. */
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
    // The icons stand 16 from the edge.
    paddingHorizontal: 4,
  },
  title: { flex: 1 },
  first: { marginLeft: 12 },
});
