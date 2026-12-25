import React from 'react';
import {
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PageScrollContext } from '../components/common';
import type { AppModel } from '../hooks/useAppModel';
import { useWindowClass } from '../hooks/useWindowClass';
import { AddMenu } from './AddMenu';
import TabBar from './TabBar';
import type { Screen } from './routes';
import { PageSwitch, type PinSwitch } from './PageSwitch';

export function TabLayout({
  app,
  pin,
  fab,
  go,
}: {
  app: AppModel;
  pin: PinSwitch;
  fab: boolean;
  go: (screen: Screen) => void;
}) {
  const { tab, screen, keyboard, paging, setEdit } = app;
  const inset = useSafeAreaInsets();
  const size = useWindowClass();
  const compact = size === 'compact';
  const paddingBottom = screen || !compact ? inset.bottom + 24 : fab ? 96 : 24;
  const onScroll = ({
    nativeEvent: view,
  }: NativeSyntheticEvent<NativeScrollEvent>) => {
    paging.leave(view.contentOffset.y);
    if (
      paging.hasMore.current &&
      view.contentOffset.y + view.layoutMeasurement.height >
        view.contentSize.height - 900
    )
      paging.more();
  };
  return (
    <View
      style={[s.fill, { flexDirection: compact ? 'column' : 'row-reverse' }]}
    >
      <View style={s.fill}>
        <View key={tab} style={s.fill}>
          <View
            style={[
              s.page,
              !compact && s.roomy,
              size === 'expanded' && !screen && s.wide,
            ]}
          >
            <PageScrollContext.Provider
              value={{
                paddingBottom,
                onScroll,
                place: tab + (screen ?? ''),
                start: paging.start,
              }}
            >
              <PageSwitch app={app} pin={pin} />
            </PageScrollContext.Provider>
          </View>
        </View>
      </View>
      {!screen && !keyboard && (
        <TabBar
          active={tab}
          select={app.selectTab}
          menu={() => app.setMenu(true)}
          go={go}
        />
      )}
      {fab && !keyboard && (
        <AddMenu
          open={app.addMenu}
          setOpen={app.setAddMenu}
          add={app.add}
          debt={() => setEdit({ type: 'wallet', kind: app.debtSide })}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1 },
  page: { flex: 1, width: '100%', maxWidth: 688, alignSelf: 'center' },
  roomy: { paddingHorizontal: 8 },
  wide: { maxWidth: 980 },
});
