import React, { useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EventDay } from '../../../components/icons/icons';
import { Data, Wallet, uid, upsert } from '../../../domain/domain';
import { notify, pickMonth } from '../../../components/overlays/Overlays';
import { FormScroll } from '../../../components/ui/FormScroll';
import { KeyboardRoom } from '../../../components/ui/KeyboardRoom';
import { PageHeader } from '../../../components/ui/PageHeader';
import { DetailRow } from '../../../components/ui/DetailRow';
import { Amount } from '../../../components/ui/Amount';
import { ColorPick } from '../../../components/ui/ColorPick';
import { IconPick } from '../../../components/ui/IconPick';
import { PageFooter } from '../../../components/ui/PageFooter';
import { TextBox } from '../../../components/ui/TextBox';
import { toneOf, tones } from '../../../components/ui/WalletAvatar';
import { lightColors } from '../../../theme/colors';
import { useAppTheme } from '../../../theme';
import { useUnsaved } from '../../../hooks/unsaved';
import { monthOf, monthEnd } from '../utils/goalPlan';

const goalTypes = [
  'Du lịch',
  'Công nghệ',
  'Nhà cửa',
  'Học tập',
  'Xe cộ',
  'Quà tặng',
];

/** 19d · Thêm mục tiêu, and the same page to change one. */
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
  const { colors } = useAppTheme();
  const { top } = useSafeAreaInsets();
  const [target, setTarget] = useState(String(w?.target || ''));
  const [name, setName] = useState(w?.name || '');
  const [due, setDue] = useState(w?.due);
  const [type, setType] = useState(w?.type || goalTypes[0]);
  const [tone, setTone] = useState(w ? toneOf(w) : tones[1]);
  useUnsaved(target, name, due, type, tone);
  return (
    <KeyboardRoom above={top} style={s.grow}>
      <PageHeader title={w ? 'Sửa mục tiêu' : 'Thêm mục tiêu'} back={back} />
      <FormScroll contentStyle={s.form}>
        <Amount
          caption="Số tiền cần để dành"
          label="Số tiền cần để dành"
          value={target}
          set={setTarget}
        />
        <TextBox
          label="Tên mục tiêu"
          hint="Ví dụ: Du lịch Đà Lạt"
          value={name}
          set={setName}
        />
        <View style={[s.list, { backgroundColor: colors.surfaceContainerLow }]}>
          <DetailRow
            icon={EventDay}
            text={due ? 'Hạn ' + monthOf(due) : 'Chọn hạn'}
            color={due ? undefined : colors.onSurfaceVariant}
            onPress={() =>
              pickMonth(
                due || today,
                date => setDue(monthEnd(date)),
                true,
                due ? () => setDue(undefined) : undefined,
              )
            }
          />
        </View>
        <View style={s.look}>
          <Text variant="titleSmall">Biểu tượng & màu</Text>
          <IconPick
            types={goalTypes}
            value={type}
            tone={tone}
            set={setType}
            spread
          />
          <ColorPick value={tone} set={setTone} size={36} />
        </View>
      </FormScroll>
      <PageFooter
        title={w ? 'Lưu' : 'Tạo mục tiêu'}
        ready={Number(target) > 0}
        onPress={() => {
          Keyboard.dismiss();
          if (!name.trim() || !Number(target))
            return notify('Còn thiếu thông tin', 'Nhập số tiền và tên.');
          const next: Wallet = {
            note: '',
            opening: 0,
            ...w,
            id: w?.id || uid(),
            name: name.trim(),
            kind: 'goal',
            type,
            color: lightColors[tone[1]],
            target: Number(target),
            due,
          };
          save({
            ...data,
            wallets: w ? upsert(data.wallets, next) : [...data.wallets, next],
          });
        }}
      />
    </KeyboardRoom>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  form: { gap: 20, paddingTop: 12, paddingHorizontal: 16, paddingBottom: 20 },
  look: { gap: 10 },
  list: { borderRadius: 16, paddingVertical: 4, overflow: 'hidden' },
});
