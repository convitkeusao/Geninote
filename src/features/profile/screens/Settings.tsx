/** "Cài đặt": the app's own pages, opened from the side menu. */
import React from 'react';
import { StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import { Card, Header, ItemRow, PageScroll, Toggle } from '../../../components';
import { LockKeyhole, Palette } from '../../../components/icons/icons';
import { useAppTheme } from '../../../theme';

export default function Settings(p: {
  theme: string;
  chooseTheme: () => void;
  /** Missing when this phone has no screen lock to rely on. */
  pin?: { on: boolean; toggle: () => void };
  back: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <>
      <Header title="Cài đặt" back={p.back} />
      <PageScroll>
        <Card list>
          <ItemRow
            look={{ icon: Palette }}
            title="Giao diện"
            detail={p.theme}
            onPress={p.chooseTheme}
          />
          {p.pin && (
            <ItemRow
              look={{ icon: LockKeyhole }}
              title="Khóa bằng mã PIN"
              onPress={p.pin.toggle}
              end={
                <Toggle
                  label="Khóa bằng mã PIN"
                  value={p.pin.on}
                  onValueChange={p.pin.toggle}
                />
              }
            />
          )}
        </Card>
        <Text
          variant="bodyMedium"
          style={[s.version, { color: colors.onSplashMuted }]}
        >
          Phiên bản 1.0
        </Text>
      </PageScroll>
    </>
  );
}

const s = StyleSheet.create({
  version: { marginTop: 24, textAlign: 'center' },
});
