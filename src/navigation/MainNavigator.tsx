import React from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import OverlayHost from '../components/common/overlays/OverlayHost';
import { useWindowClass } from '../hooks/useWindowClass';
import { componentSize, useAppTheme } from '../theme';
import { useAppModel, type AppModelInput } from '../hooks/useAppModel';
import { SideMenu } from './SideMenu';
import { FormSwitch } from './FormSwitch';
import { OnboardingSteps } from './OnboardingSteps';
import { TabLayout } from './TabLayout';
import type { Screen } from './routes';

export default function MainNavigator({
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
  const fab = root && app.tab < 2;
  const menu = root && d.ready && app.menu;
  const go = (to: Screen) =>
    to === 'Ngân sách' ? app.openBudgets() : app.go(to);
  const compact = useWindowClass() === 'compact';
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
        {!d.ready ? (
          <OnboardingSteps app={app} />
        ) : edit ? (
          <FormSwitch app={app} edit={edit} />
        ) : (
          <TabLayout app={app} pin={pin} fab={fab} go={go} />
        )}
      </View>
      {menu && !locked && <SideMenu close={() => app.setMenu(false)} go={go} />}
      <OverlayHost
        page={place + app.tab}
        above={
          !d.ready || edit || screen === 'Chuyển tiền'
            ? componentSize.strongButton + 40
            : app.keyboard
            ? 0
            : !screen && compact
            ? componentSize.tabBar + (fab ? componentSize.fab + 16 : 0)
            : 0
        }
      />
    </>
  );
}
