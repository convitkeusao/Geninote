import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import {
  BellActive,
  ChevronRight,
  EditNote,
  type AppIcon,
} from '../icons/icons';
import { Toggle } from './Toggle';
import { useAppTheme } from '../../theme';

/** One row of a group: 20dp corners outside, 6dp between rows. */
export function Row({
  first,
  last,
  onPress,
  label,
  children,
}: {
  first?: boolean;
  last?: boolean;
  onPress?: () => void;
  label?: string;
  children: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  return (
    <TouchableRipple
      borderless
      onPress={onPress}
      disabled={!onPress}
      accessible={!!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={label}
      style={[
        s.row,
        first && s.first,
        last && s.last,
        { backgroundColor: colors.surfaceContainerLow },
      ]}
    >
      <View style={s.rowBody}>{children}</View>
    </TouchableRipple>
  );
}

/** A row that opens a dialog. Without onPress there is nothing to choose. */
export function PickRow({
  icon: Glyph,
  value,
  muted,
  ...row
}: {
  icon: AppIcon;
  value: string;
  muted?: boolean;
  first?: boolean;
  last?: boolean;
  onPress?: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <Row {...row} label={value}>
      <Glyph size={22} color={colors.onSurfaceVariant} />
      <Text
        variant="bodyLarge"
        numberOfLines={1}
        style={[s.grow, muted && { color: colors.onSurfaceVariant }]}
      >
        {value}
      </Text>
      {row.onPress && (
        <ChevronRight size={22} color={colors.onSurfaceVariant} />
      )}
    </Row>
  );
}

/** Text typed straight into a row. */
export function RowInput({
  value,
  set,
  placeholder,
}: {
  value: string;
  set: (value: string) => void;
  placeholder: string;
}) {
  const { colors } = useAppTheme();
  return (
    <TextInput
      value={value}
      onChangeText={set}
      placeholder={placeholder}
      placeholderTextColor={colors.onSurfaceVariant}
      cursorColor={colors.primary}
      selectionColor={colors.primaryContainer}
      accessibilityLabel={placeholder}
      maxLength={160}
      style={[s.input, { color: colors.onSurface }]}
    />
  );
}

export function NoteRow(p: { value: string; set: (value: string) => void }) {
  const { colors } = useAppTheme();
  return (
    <Row last>
      <EditNote size={22} color={colors.onSurfaceVariant} />
      <RowInput {...p} placeholder="Thêm ghi chú" />
    </Row>
  );
}

/** A bell, a line of text and a switch. */
export function SwitchRow({
  title,
  value,
  set,
}: {
  title: string;
  value: boolean;
  set: (value: boolean) => void;
}) {
  const { colors } = useAppTheme();
  return (
    <View
      style={[s.switchRow, { backgroundColor: colors.surfaceContainerLow }]}
    >
      <BellActive size={22} color={colors.onSurfaceVariant} />
      <Text variant="bodyLarge" style={s.grow}>
        {title}
      </Text>
      <Toggle label={title} value={value} onValueChange={() => set(!value)} />
    </View>
  );
}

/** A small extra: 12dp corners on surface-container-low. */
export function Extra({
  icon: Glyph,
  label,
  onPress,
}: {
  icon: AppIcon;
  label: string;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <TouchableRipple
      borderless
      onPress={onPress}
      hitSlop={{ top: 6, bottom: 6 }}
      accessibilityRole="button"
      style={[s.extra, { backgroundColor: colors.surfaceContainerLow }]}
    >
      <View style={s.extraBody}>
        <Glyph size={18} color={colors.primary} />
        <Text variant="labelLarge" textBreakStrategy="simple">
          {label}
        </Text>
      </View>
    </TouchableRipple>
  );
}

/** A small heading with a text action at the end. */
export function Heading({
  title,
  action,
  onPress,
}: {
  title: string;
  action?: string;
  onPress?: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={s.heading}>
      <Text variant="titleSmall" style={s.grow}>
        {title}
      </Text>
      {!!action && (
        <Text
          variant="labelLarge"
          onPress={onPress}
          accessibilityRole="button"
          suppressHighlighting
          style={[s.action, { color: colors.primary }]}
        >
          {action}
        </Text>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  heading: { flexDirection: 'row', alignItems: 'center' },
  action: { paddingVertical: 8, marginVertical: -8, paddingLeft: 16 },
  row: { borderRadius: 6 },
  rowBody: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingLeft: 16,
    paddingRight: 12,
  },
  first: { borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  last: { borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  input: {
    flex: 1,
    minHeight: 52,
    padding: 0,
    fontSize: 16,
    letterSpacing: 0.5,
  },
  switchRow: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 20,
    paddingHorizontal: 16,
  },
  extra: { borderRadius: 12 },
  extraBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingLeft: 10,
    paddingRight: 14,
    paddingVertical: 8,
  },
});
