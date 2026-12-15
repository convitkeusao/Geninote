import React, { useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Trash } from '../../../components/icons/icons';
import {
  Data,
  Wallet,
  balance,
  money,
  uid,
  upsert,
} from '../../../domain/domain';
import { confirm, notify } from '../../../components/overlays/Overlays';
import { FormScroll } from '../../../components/ui/FormScroll';
import { KeyboardRoom } from '../../../components/ui/KeyboardRoom';
import { PageHeader } from '../../../components/ui/PageHeader';
import { lightColors } from '../../../theme/colors';
import { useAppTheme } from '../../../theme';
import { useUnsaved } from '../../../hooks/unsaved';
import {
  WalletAvatar,
  toneOf,
  tones,
  walletIcons,
} from '../../../components/ui/WalletAvatar';
import { TextBox } from '../../../components/ui/TextBox';
import { IconPick } from '../../../components/ui/IconPick';
import { ColorPick } from '../../../components/ui/ColorPick';
import { PageFooter } from '../../../components/ui/PageFooter';

/** 13 · Tạo ví mới, and the same page to change an ordinary wallet. */
export function WalletForm({
  d,
  wallet: w,
  back,
  save,
}: {
  d: Data;
  wallet?: Wallet;
  back: () => void;
  save: (data: Data) => void;
}) {
  const { colors } = useAppTheme();
  const { top } = useSafeAreaInsets();
  const [name, setName] = useState(w?.name || '');
  const [opening, setOpening] = useState(String(w?.opening || ''));
  const [type, setType] = useState(w?.type || 'Ngân hàng');
  const [tone, setTone] = useState(w ? toneOf(w) : tones[1]);
  useUnsaved(name, opening, type, tone);
  const look = { type, color: lightColors[tone[1]] };
  const cash = w?.id === 'cash';
  const remove = () =>
    d.entries.some(e => e.wallet === w?.id)
      ? notify('Không thể xóa ví này', 'Ví đã có giao dịch.')
      : confirm({
          title: 'Xóa ' + w?.name + '?',
          message: 'Không thể hoàn tác.',
          action: 'Xóa',
          danger: true,
          on: () =>
            save({ ...d, wallets: d.wallets.filter(x => x.id !== w?.id) }),
        });
  return (
    <KeyboardRoom above={top} style={s.grow}>
      <PageHeader
        title={w ? 'Sửa ví' : 'Tạo ví mới'}
        back={back}
        actions={
          w && !cash ? [{ icon: Trash, label: 'Xóa ví', onPress: remove }] : []
        }
      />
      <FormScroll contentStyle={s.form}>
        <View
          style={[s.preview, { backgroundColor: colors.surfaceContainerHigh }]}
        >
          <WalletAvatar wallet={look} size={48} />
          <View style={s.grow}>
            <Text variant="titleMedium" numberOfLines={1}>
              {name.trim() || 'Tên ví'}
            </Text>
            <Text
              variant="bodyMedium"
              style={{ color: colors.onSurfaceVariant }}
            >
              {money((w ? balance(d, w) - w.opening : 0) + Number(opening))}
            </Text>
          </View>
        </View>
        {!cash && <TextBox label="Tên ví" value={name} set={setName} />}
        <TextBox
          label="Số dư ban đầu"
          value={opening}
          set={setOpening}
          numeric
        />
        {!cash && (
          <View style={s.choice}>
            <Text variant="titleSmall">Biểu tượng</Text>
            <IconPick
              types={Object.keys(walletIcons)}
              value={type}
              tone={tone}
              set={setType}
            />
          </View>
        )}
        <View style={s.choice}>
          <Text variant="titleSmall">Màu</Text>
          <ColorPick value={tone} set={setTone} />
        </View>
      </FormScroll>
      <PageFooter
        title={w ? 'Lưu' : 'Tạo ví'}
        onPress={() => {
          Keyboard.dismiss();
          const next = {
            note: '',
            ...w,
            ...look,
            id: w?.id || uid(),
            name: name.trim(),
            opening: Number(opening),
          };
          // New wallets go last, so cash stays on top.
          save({
            ...d,
            wallets: w ? upsert(d.wallets, next) : [...d.wallets, next],
          });
        }}
      />
    </KeyboardRoom>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  form: {
    gap: 20,
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  preview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderRadius: 16,
    padding: 16,
  },
  choice: { gap: 10 },
});
