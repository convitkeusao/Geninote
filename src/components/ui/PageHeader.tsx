import React from 'react';
import { StyleSheet, View } from 'react-native';
import { IconButton } from 'react-native-paper';
import { BackArrow, X, type AppIcon } from '../icons/icons';
import { useAppTheme } from '../../theme';
import { Bold } from './Bold';

/** Bold page title with icon buttons, at the top of the main pages. */
export function PageHeader({
  title,
  back,
  closing,
  actions = [],
}: {
  title: string;
  /** Only when the page was opened from another one. */
  back?: () => void;
  /** A form: leaving it drops what was typed. */
  closing?: boolean;
  actions?: {
    icon: AppIcon;
    label: string;
    /** The view on screen, when the button switches between views. */
    on?: boolean;
    onPress: () => void;
  }[];
}) {
  const { colors } = useAppTheme();
  return (
    <View style={[s.pageHeader, !!back && s.pageHeaderBack]}>
      {back ? (
        <IconButton
          icon={closing ? X : BackArrow}
          size={24}
          style={s.headerButton}
          accessibilityLabel={closing ? 'Đóng' : 'Quay lại'}
          onPress={back}
        />
      ) : null}
      <Bold variant="titleLargeBold" style={s.grow} numberOfLines={1}>
        {title}
      </Bold>
      {actions.map(a => (
        <IconButton
          key={a.label}
          icon={a.icon}
          size={24}
          style={a.on ? s.headerOn : s.headerButton}
          iconColor={
            a.on ? colors.onSecondaryContainer : colors.onSurfaceVariant
          }
          containerColor={a.on ? colors.secondaryContainer : undefined}
          selected={a.on}
          accessibilityLabel={a.label}
          onPress={a.onPress}
        />
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  pageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    // As tall as with a button, so the title stays put from tab to tab.
    minHeight: 56,
    paddingTop: 8,
    paddingLeft: 24,
    paddingRight: 8,
  },
  pageHeaderBack: { paddingLeft: 4 },
  headerButton: { width: 48, height: 48, margin: 0 },
  headerOn: { width: 40, height: 40, margin: 4 },
});
