import React from 'react';
import {
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Fade, PageScrollContext } from '../../components';
import type { AppModel } from '../hooks/useAppModel';
import { useWindowClass } from '../../hooks/useWindowClass';
import { RecordMenu } from '../navigation/RecordMenu';
import TabBar from '../navigation/TabBar';
import type { Screen } from '../types';
import { Page, type PinSwitch } from './Page';

/** The tabs and the pages opened from them. Each keeps its header and scrolls below it. */
export function Tabs({
  app,
  pin,
  fab,
  go,
}: {
  app: AppModel;
  pin: PinSwitch;
  fab: boolean;
  /** Opens a page of the menu. */
  go: (screen: Screen) => void;
}) {
  const { tab, screen, keyboard, paging, setEdit } = app;
  const inset = useSafeAreaInsets();
  const size = useWindowClass();
  const compact = size === 'compact';
  const paddingBottom = screen || !compact ? inset.bottom + 24 : fab ? 88 : 24;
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
        {/* A new view for each tab: a kept one shows for a moment before it fades in. */}
        <Fade key={tab} style={s.fill}>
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
              <Page app={app} pin={pin} />
            </PageScrollContext.Provider>
          </View>
        </Fade>
      </View>
      {!screen && !keyboard && (
        <TabBar
          active={tab}
          select={app.selectTab}
          menu={() => app.setMenu(true)}
          go={go}
        />
      )}
      {/* Last, so that it covers the bar too. */}
      {fab && !keyboard && (
        <RecordMenu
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
  // On a wide window the page, header included, stays a readable column.
  page: { flex: 1, width: '100%', maxWidth: 688, alignSelf: 'center' },
  // With the 16 that everything keeps, 24 from the edge.
  roomy: { paddingHorizontal: 8 },
  wide: { maxWidth: 980 },
});
