import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../../../theme';

/** The picture on top and the sheet that keeps its place at the bottom. */
export function Stage({
  picture,
  gap,
  children,
}: {
  picture: React.ReactNode;
  gap: number;
  children: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  const { bottom } = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ backgroundColor: colors.surface }}
      contentContainerStyle={s.page}
    >
      <View style={s.picture}>{picture}</View>
      <View
        style={[
          s.sheet,
          {
            backgroundColor: colors.surfaceContainer,
            paddingBottom: bottom + 20,
          },
        ]}
      >
        <View style={[s.sheetBody, { gap }]}>{children}</View>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { flexGrow: 1 },
  picture: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 28,
    paddingHorizontal: 24,
  },
  sheetBody: { width: '100%', maxWidth: 480, alignSelf: 'center' },
});
