import React from 'react';
import { Keyboard, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import OverlayHost, { notify } from '../components/overlays/Overlays';
import { GoalSheet } from '../features/goals';
import { componentSize, useAppTheme } from '../theme';
import { useAppModel, type AppModelInput } from './hooks/useAppModel';
import PageMotion from './navigation/PageMotion';
import { EditForm } from './pages/EditForm';
import { FullPage, isFullPage } from './pages/FullPage';
import { SetupSteps, WelcomeSteps } from './pages/Start';
import { Tabs } from './pages/Tabs';

/** Picks what fills the screen: welcome, setup, a form, a full page or the tabs. */
export default function Main({
  pin,
  ...input
}: Omit<AppModelInput, 'locked'> & {
  pin: { screen: React.ReactNode; enabled: boolean; toggle?: () => void };
}) {
  const locked = !!pin.screen;
  const app = useAppModel({ ...input, locked });
  const { d, edit, screen, setup, stack } = app;
  const { colors } = useAppTheme();
  const inset = useSafeAreaInsets();
  const root = !edit && !screen;
  // The + button floats on Home only; Giao dịch has its own in the title.
  const fab = root && app.tab === 0;
  // The setup steps cover Home, and need the status-bar padding like other screens.
  const isHome = fab && d.ready && !setup;
  // What fills the screen now; a change of it is animated.
  const place = !d.ready
    ? 'start' + Math.max(2, app.intro)
    : setup ?? stack.length + (screen ?? '') + (edit?.type ?? '');
  const goal =
    app.goalMove && !edit && screen === 'Chi tiết ví'
      ? d.wallets.find(w => w.id === app.walletId && w.kind === 'goal')
      : undefined;
  return (
    <>
      <View
        pointerEvents={locked ? 'none' : 'auto'}
        importantForAccessibility={locked ? 'no-hide-descendants' : 'auto'}
        style={{
          flex: 1,
          backgroundColor: colors.background,
          paddingTop: isHome ? 0 : inset.top,
        }}
      >
        <PageMotion id={place} depth={stack.length + (edit ? 1 : 0)}>
          {!d.ready ? (
            <WelcomeSteps app={app} />
          ) : setup && !(setup === 'first' && edit) ? (
            <SetupSteps app={app} step={setup} />
          ) : edit ? (
            <EditForm app={app} edit={edit} />
          ) : isFullPage(screen) ? (
            <FullPage app={app} screen={screen} />
          ) : (
            <Tabs app={app} pin={pin} isHome={isHome} fab={fab} />
          )}
        </PageMotion>
      </View>
      {app.goalMove && goal && (
        <GoalSheet
          data={d}
          goal={goal}
          today={app.today}
          start={app.goalMove}
          close={() => {
            Keyboard.dismiss();
            app.setGoalMove(undefined);
          }}
          save={(value, message) =>
            void app.save(value, false, () => {
              app.setGoalMove(undefined);
              notify(message, undefined, 'success');
            })
          }
        />
      )}
      <OverlayHost
        above={
          !d.ready || !root
            ? componentSize.button + 16
            : app.keyboard
            ? 0
            : componentSize.tabBar + (fab ? componentSize.fab + 16 : 0)
        }
      />
    </>
  );
}
