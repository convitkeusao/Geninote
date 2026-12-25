import React, { useState } from 'react';
import { Keyboard } from 'react-native';
import { setupWallets } from '../utils/financeData';
import { WalletSetupScreen } from '../screens/onboarding/WalletSetupScreen';
import { FoundBackup, SignInScreen } from '../screens/onboarding/SignInScreen';
import { backupTime } from '../api/driveService';
import type { AppModel } from '../hooks/useAppModel';

export function OnboardingSteps({ app }: { app: AppModel }) {
  const { d, intro, setIntro, backup } = app;
  const { drive, found, setFound } = backup;
  const [cash, setCash] = useState('');
  const [online, setOnline] = useState('');
  if (intro === 0)
    return found ? (
      <FoundBackup
        when={backupTime(found.time)}
        wallets={found.wallets}
        entries={found.entries}
        busy={drive.busy}
        fresh={() => {
          setFound(undefined);
          setIntro(1);
        }}
        restore={() => void backup.restoreFound()}
      />
    ) : (
      <SignInScreen
        busy={drive.busy}
        google={() => void backup.signIn()}
        skip={() => setIntro(1)}
      />
    );
  return (
    <WalletSetupScreen
      cash={cash}
      setCash={setCash}
      online={online}
      setOnline={setOnline}
      done={() => {
        Keyboard.dismiss();
        const wallets = setupWallets(d, cash, online);
        void app.save({ ...d, wallets, ready: true }, true, () => {
          app.setStack([]);
          app.setTab(0);
        });
      }}
    />
  );
}
