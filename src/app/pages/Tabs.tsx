import React, { useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createEntryDraft } from '../../domain/finance';
import { space, useAppTheme } from '../../theme';
import type { AppModel } from '../hooks/useAppModel';
import PageMotion from '../navigation/PageMotion';
import TabBar, { RecordMenu, useWindowClass } from '../navigation/TabBar';
import { Page, type PinSwitch } from './Page';

/** The tabs and the pages opened from them, in one scrolling area. */
export function Tabs({
  app,
  pin,
  isHome,
  fab,
}: {
  app: AppModel;
  pin: PinSwitch;
  isHome: boolean;
  fab: boolean;
}) {
  const { d, tab, screen, keyboard, paging, setEdit } = app;
  const { colors } = useAppTheme();
  const inset = useSafeAreaInsets();
  const compact = useWindowClass() === 'compact';
  const scroll = useRef<ScrollView>(null);
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [tab, screen]);
  const paddingBottom = isHome ? 0 : screen ? inset.bottom + 24 : fab ? 96 : 24;
  return (
    <View
      style={[s.fill, { flexDirection: compact ? 'column' : 'row-reverse' }]}
    >
      <View style={s.fill}>
        <PageMotion id={tab}>
          <ScrollView
            ref={scroll}
            style={s.fill}
            scrollEventThrottle={100}
            onScroll={({ nativeEvent: view }) => {
              if (
                paging.hasMore.current &&
                view.contentOffset.y + view.layoutMeasurement.height >
                  view.contentSize.height - 900
              )
                paging.more();
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[s.content, { paddingBottom }]}
          >
            <Page app={app} pin={pin} />
          </ScrollView>
        </PageMotion>
        {isHome && (
          // Home scrolls under the status bar; this keeps the clock readable.
          <View
            pointerEvents="none"
            style={[
              s.statusBar,
              { height: inset.top, backgroundColor: colors.background },
            ]}
          />
        )}
        {fab && !keyboard && (
          <RecordMenu
            open={app.addMenu}
            setOpen={app.setAddMenu}
            transfer={() => app.openTransfer()}
            record={() =>
              void app.listen(
                text => app.add(false, text),
                'Bạn vẫn có thể ghi thu chi bằng biểu mẫu.',
              )
            }
            add={() => app.add()}
            debt={() => setEdit({ type: 'wallet', kind: app.debtSide })}
            receipt={() => {
              const draft = createEntryDraft(d, false, '');
              if (draft) setEdit({ ...draft, camera: true });
            }}
          />
        )}
      </View>
      {!screen && !keyboard && (
        <TabBar
          active={tab}
          top={isHome ? inset.top : 0}
          select={app.selectTab}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1 },
  content: {
    gap: space.block,
    flexGrow: 1,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  statusBar: { position: 'absolute', top: 0, left: 0, right: 0 },
});
