import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Fade } from '../components';
import OverlayHost from '../components/overlays/Overlays';
import { useWindowClass } from '../hooks/useWindowClass';
import { componentSize, useAppTheme } from '../theme';
import { useAppModel, type AppModelInput } from './hooks/useAppModel';
import { SideMenu } from './navigation/SideMenu';
import { EditForm } from './pages/EditForm';
import { WelcomeSteps } from './pages/WelcomeSteps';
import { Tabs } from './pages/Tabs';
import type { Screen } from './types';

/** Pages with a + button at the bottom. */
const lists: Screen[] = ['Ngân sách', 'Sổ nợ', 'Mục tiêu'];

/** Picks what fills the screen: welcome, a form or the tabs with their pages. */
export default function Main({
  pin,
  ...input
}: Omit<AppModelInput, 'locked'> & {
  pin: { screen: React.ReactNode; enabled: boolean; toggle?: () => void };
}) {
  const locked = !!pin.screen;
  const app = useAppModel({ ...input, locked });
  const { d, edit, screen, stack } = app;
  const { colors } = useAppTheme();
  const inset = useSafeAreaInsets();
  const root = !edit && !screen;
  // The + button floats on Tổng quan and Giao dịch; Báo cáo only shows what is there.
  const fab = root && app.tab < 2;
  const menu = root && d.ready && app.menu;
  const go = (to: Screen) =>
    to === 'Ngân sách' ? app.openBudgets() : app.go(to);
  const compact = useWindowClass() === 'compact';
  // What fills the screen now; a change of it is animated.
  const place = !d.ready
    ? 'start' + app.intro + (app.backup.found ? 'found' : '')
    : stack.length + (screen ?? '') + (edit?.type ?? '');
  return (
    <>
      <View
        pointerEvents={locked ? 'none' : 'auto'}
        importantForAccessibility={
          locked || menu ? 'no-hide-descendants' : 'auto'
        }
        style={{
          flex: 1,
          backgroundColor: colors.splash,
          paddingTop: inset.top,
        }}
      >
        <Fade id={place} style={s.fill}>
          {!d.ready ? (
            <WelcomeSteps app={app} />
          ) : edit ? (
            <EditForm app={app} edit={edit} />
          ) : (
            <Tabs app={app} pin={pin} fab={fab} go={go} />
          )}
        </Fade>
      </View>
      {menu && !locked && <SideMenu close={() => app.setMenu(false)} go={go} />}
      <OverlayHost
        page={place + app.tab}
        above={
          // Above the button of a form; other pages have none at the bottom.
          !d.ready || edit || screen === 'Chuyển tiền'
            ? componentSize.button + 40
            : app.keyboard
            ? 0
            : screen
            ? lists.includes(screen)
              ? componentSize.fab + 16
              : 0
            : compact
            ? componentSize.tabBar + (fab ? componentSize.fab + 16 : 0)
            : 0
        }
      />
    </>
  );
}

const s = StyleSheet.create({ fill: { flex: 1 } });
