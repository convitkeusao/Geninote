import React from 'react';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useWindowClass } from '../../hooks/useWindowClass';
import { center, componentSize } from '../../theme';
import { recordButton } from '../../theme/colors';
import { Plus } from '../icons/icons';
import { Press } from './Press';

/** The + at the lower right of a list, to add to it. */
export function Fab({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  const { bottom } = useSafeAreaInsets();
  // In line with the cards.
  const compact = useWindowClass() === 'compact';
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[s.fab, { bottom: bottom + 16, right: compact ? 16 : 24 }]}
    >
      <Plus size={24} color={recordButton.ink} />
    </Press>
  );
}

const s = StyleSheet.create({
  fab: {
    ...center,
    position: 'absolute',
    width: componentSize.fab,
    height: componentSize.fab,
    borderRadius: 16,
    backgroundColor: recordButton.fill,
  },
});
