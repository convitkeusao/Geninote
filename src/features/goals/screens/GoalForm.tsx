import React, { useState } from 'react';
import {
  Card,
  AmountInput,
  Form,
  goalTypes,
  InfoRow,
  InputRow,
  TypeChoice,
} from '../../../components';
import { notify, pickMonth } from '../../../components/overlays/Overlays';
import { Data, Wallet, uid, upsert } from '../../../domain/domain';
import { useUnsaved } from '../../../hooks/unsaved';
import { walletColors } from '../../../theme/colors';
import { monthOf, monthEnd } from '../utils/goalPlan';

/** A new goal, or one being changed. */
export function GoalForm({
  data,
  goal: w,
  today,
  back,
  save,
}: {
  data: Data;
  goal?: Wallet;
  today: string;
  back: () => void;
  save: (data: Data) => void;
}) {
  const [target, setTarget] = useState(String(w?.target || ''));
  const [name, setName] = useState(w?.name || '');
  const [due, setDue] = useState(w?.due);
  const [type, setType] = useState(w?.type || goalTypes[0]);
  useUnsaved(target, name, due, type);
  const submit = () => {
    if (!name.trim()) return notify('Nhập tên mục tiêu');
    const next: Wallet = {
      note: '',
      opening: 0,
      color: walletColors.lent,
      ...w,
      id: w?.id || uid(),
      name: name.trim(),
      kind: 'goal',
      type,
      target: Number(target),
      due,
    };
    save({
      ...data,
      wallets: w ? upsert(data.wallets, next) : [...data.wallets, next],
    });
  };
  return (
    <Form
      title={w ? 'Sửa mục tiêu' : 'Thêm mục tiêu'}
      back={back}
      ready={Number(target) > 0}
      save={submit}
    >
      <AmountInput
        caption
        label="Số tiền cần để dành"
        value={target}
        set={setTarget}
      />
      <TypeChoice types={goalTypes} value={type} set={setType} />
      <Card list>
        <InputRow
          label="Tên mục tiêu"
          value={name}
          set={setName}
          placeholder="Ví dụ: Đà Lạt"
          maxLength={80}
        />
        <InfoRow
          last
          label="Hạn"
          value={due ? monthOf(due) : ''}
          onPress={() =>
            pickMonth(
              due || today,
              date => setDue(monthEnd(date)),
              true,
              due ? () => setDue(undefined) : undefined,
            )
          }
        />
      </Card>
    </Form>
  );
}
