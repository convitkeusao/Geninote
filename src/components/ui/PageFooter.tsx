import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Trash } from '../icons/icons';
import { buttonIcon } from './buttonIcon';
import { useAppTheme } from '../../theme';

/** The big button at the bottom of a form page. */
export function PageFooter({
  title,
  onPress,
  ready = true,
  remove,
}: {
  title: string;
  onPress: () => void;
  /** False while there is no amount yet: the button is greyed out. */
  ready?: boolean;
  /** A red text button below, to delete what the form changes. */
  remove?: { title: string; onPress: () => void };
}) {
  const { colors } = useAppTheme();
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={[s.footer, { paddingBottom: bottom + (remove ? 4 : 8) }]}>
      <Button
        mode="contained"
        disabled={!ready}
        onPress={onPress}
        contentStyle={s.big}
        labelStyle={s.bigLabel}
        children={title}
      />
      {remove && (
        <Button
          icon={buttonIcon(Trash)}
          textColor={colors.error}
          onPress={remove.onPress}
          style={s.remove}
          contentStyle={s.removeBody}
          labelStyle={s.bigLabel}
          children={remove.title}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  footer: { paddingTop: 8, paddingHorizontal: 24 },
  big: { height: 56 },
  remove: { marginTop: 4 },
  removeBody: { height: 48 },
  bigLabel: { fontSize: 16, lineHeight: 24, letterSpacing: 0.15 },
});
