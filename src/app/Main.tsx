import React from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PageMotion } from '../components';
import OverlayHost from '../components/overlays/Overlays';
import { componentSize, useAppTheme } from '../theme';
import { useAppModel, type AppModelInput } from './hooks/useAppModel';
import { SideMenu } from './navigation/SideMenu';
import { EditForm } from './pages/EditForm';
import { WelcomeSteps } from './pages/WelcomeSteps';
import { Tabs } from './pages/Tabs';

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
        <PageMotion id={place} depth={stack.length + (edit ? 1 : 0)}>
          {!d.ready ? (
            <WelcomeSteps app={app} />
          ) : edit ? (
            <EditForm app={app} edit={edit} />
          ) : (
            <Tabs app={app} pin={pin} fab={fab} />
          )}
        </PageMotion>
      </View>
      {menu && !locked && (
        <SideMenu
          close={() => app.setMenu(false)}
          go={to => (to === 'Ngân sách' ? app.openBudgets() : app.go(to))}
        />
      )}
      <OverlayHost
        page={place + app.tab}
        above={
          // Above the button of a form; other pages have none at the bottom.
          !d.ready || edit || screen === 'Chuyển tiền'
            ? componentSize.button + 40
            : app.keyboard || screen
            ? 0
            : componentSize.tabBar + (fab ? componentSize.fab + 16 : 0)
        }
      />
    </>
  );
}
