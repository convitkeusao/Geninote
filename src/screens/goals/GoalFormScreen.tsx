import React, { useState } from 'react';
import {
  AmountInput,
  SelectField,
  Fields,
  Form,
  goalTypes,
  TextInputRow,
  TypeChoice,
} from '../../components/common';
import { Calendar, Savings } from '../../components/common/icons/icons';
import {
  notify,
  pickMonth,
} from '../../components/common/overlays/OverlayHost';
import { Data, Wallet, uid, upsert } from '../../utils';
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges';
import { walletColors } from '../../theme/colors';
import { monthOf, monthEnd } from '../../utils/goalPlan';

export function GoalFormScreen({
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
  useUnsavedChanges(target, name, due, type);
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
      <AmountInput label="Số tiền cần để dành" value={target} set={setTarget} />
      <TypeChoice types={goalTypes} value={type} set={setType} />
      <Fields>
        <TextInputRow
          label="Tên mục tiêu"
          icon={Savings}
          value={name}
          set={setName}
          placeholder="Ví dụ: Đà Lạt"
          maxLength={80}
        />
        <SelectField
          label="Hạn"
          icon={Calendar}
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
      </Fields>
    </Form>
  );
}
