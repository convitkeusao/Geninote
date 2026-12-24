import React, { useState } from 'react';
import { Keyboard } from 'react-native';
import { setupWallets } from '../../domain/finance';
import { CreateWallet, FoundBackup, SignIn } from '../../features/onboarding';
import { backupTime } from '../../services/drive';
import type { AppModel } from '../hooks/useAppModel';

/** Before there is any data: signing in and the first wallets. */
export function WelcomeSteps({ app }: { app: AppModel }) {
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
      <SignIn
        busy={drive.busy}
        google={() => void backup.signIn()}
        skip={() => setIntro(1)}
      />
    );
  return (
    <CreateWallet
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
