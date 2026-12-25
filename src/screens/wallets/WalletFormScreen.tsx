import React, { useState } from 'react';
import { AmountInput, Form } from '../../components/common';
import { Trash } from '../../components/common/icons/icons';
import { Data, Wallet, balance, upsert } from '../../utils';
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges';

export function WalletFormScreen({
  d,
  wallet: w,
  back,
  save,
  remove,
}: {
  d: Data;
  wallet: Wallet;
  back: () => void;
  save: (data: Data) => void;
  remove?: () => void;
}) {
  const now = balance(d, w);
  const [amount, setAmount] = useState(String(now || ''));
  useUnsavedChanges(amount);
  return (
    <Form
      title={w.name}
      back={back}
      ready
      actions={
        remove && [{ icon: Trash, label: 'Xóa tài khoản', onPress: remove }]
      }
      save={() =>
        save({
          ...d,
          wallets: upsert(d.wallets, {
            ...w,
            opening: w.opening + Number(amount) - now,
          }),
        })
      }
    >
      <AmountInput
        caption
        typing
        label="Số dư hiện tại"
        value={amount}
        set={setAmount}
      />
    </Form>
  );
}
