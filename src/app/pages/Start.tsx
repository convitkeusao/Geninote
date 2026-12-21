import React, { useState } from 'react';
import { Keyboard } from 'react-native';
import { notify } from '../../components/overlays/Overlays';
import { setupWallets, withEntry } from '../../domain/finance';
import { saveDebt } from '../../features/debts';
import { EntryForm } from '../../features/entries';
import {
  BudgetStep,
  CreateWallet,
  DebtStep,
  FoundBackup,
  SignIn,
  Welcome,
} from '../../features/onboarding';
import { backupSize, backupTime } from '../../services/drive';
import type { AppModel } from '../hooks/useAppModel';

/** Before there is any data: the introduction, signing in and the first wallets. */
export function WelcomeSteps({ app }: { app: AppModel }) {
  const { d, intro, setIntro, backup } = app;
  const { drive, found, setFound } = backup;
  const [cash, setCash] = useState('');
  const [online, setOnline] = useState('');
  if (intro < 3)
    return <Welcome page={intro} onNext={() => setIntro(intro + 1)} />;
  if (intro === 3)
    return (
      <>
        <SignIn
          busy={drive.busy}
          google={() => void backup.signIn()}
          skip={() => setIntro(4)}
        />
        {found && (
          <FoundBackup
            when={backupTime(found.time)}
            size={backupSize(found)}
            busy={drive.busy}
            fresh={() => {
              setFound(undefined);
              setIntro(4);
            }}
            restore={() => void backup.restoreFound()}
          />
        )}
      </>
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
          app.setSetup('first');
        });
      }}
    />
  );
}

/** The steps for a new user after the first wallet: an entry, budgets, debts. */
export function SetupSteps({
  app,
  step,
}: {
  app: AppModel;
  step: 'first' | 'budget' | 'debt';
}) {
  const { d, save, setSetup, nextStep } = app;
  if (step === 'first')
    return (
      <EntryForm
        d={d}
        skip={nextStep}
        save={entry =>
          void save(withEntry(d, entry), false, () => setSetup('budget'))
        }
      />
    );
  if (step === 'budget')
    return (
      <BudgetStep
        month={app.month}
        skip={nextStep}
        save={(budgets, alerts) =>
          void save(
            {
              ...d,
              budgets: [...budgets, ...d.budgets],
              repeatBudgets: budgets.map(b => b.category),
              alerts,
            },
            false,
            () => setSetup('debt'),
          )
        }
      />
    );
  return (
    <DebtStep
      skip={nextStep}
      paste={() => {
        setSetup(undefined);
        app.go('Nhập sổ nợ');
      }}
      save={draft =>
        void save(saveDebt(d, draft), false, () => {
          setSetup(undefined);
          notify('Thiết lập xong 3/3. Bắt đầu thôi!', undefined, 'success');
        })
      }
    />
  );
}
