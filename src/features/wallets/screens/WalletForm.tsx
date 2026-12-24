import React, { useState } from 'react';
import { AmountInput, Form } from '../../../components';
import { Trash } from '../../../components/icons/icons';
import { Data, Wallet, balance, upsert } from '../../../domain/domain';
import { useUnsaved } from '../../../hooks/unsaved';

/** What is in an account now. Its entries stay; what it started with makes up the difference. */
export function WalletForm({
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
  /** Only for accounts made when there could be more than two. */
  remove?: () => void;
}) {
  const now = balance(d, w);
  const [amount, setAmount] = useState(String(now || ''));
  useUnsaved(amount);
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
