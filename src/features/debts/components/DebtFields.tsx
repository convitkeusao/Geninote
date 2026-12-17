import React from 'react';
import { NativeModules, StyleSheet, View } from 'react-native';
import { IconButton, Text } from 'react-native-paper';
import { EventDay, Contacts, EditNote } from '../../../components/icons/icons';
import { pretty } from '../../../domain/domain';
import type { DebtDraft, DebtKind } from '../utils/debts';
import { notify, pick } from '../../../components/overlays/Overlays';
import { useAppTheme } from '../../../theme';
import { Pill } from '../../../components/ui/Pill';
import { Amount } from '../../../components/ui/Amount';
import {
  Row,
  RowInput,
  PickRow,
  NoteRow,
  SwitchRow,
  Extra,
} from '../../../components/ui/formRows';

/** What a debt needs, on 00h and on "17d · Thêm khoản nợ". */
export function DebtFields({
  sides,
  caption,
  value,
  set,
  noReminder,
  paste,
}: {
  /** The two sides to pick from; none when the side is fixed. */
  sides?: [DebtKind, string][];
  caption: string;
  value: DebtDraft;
  set: (part: Partial<DebtDraft>) => void;
  noReminder?: boolean;
  /** "Dán danh sách nợ": many debts at once. */
  paste?: () => void;
}) {
  const { colors } = useAppTheme();
  const { kind, name, amount, due, note, remind } = value;
  const contact = async () => {
    try {
      const picked = await NativeModules.FinanceDevice.open(7);
      if (picked) set({ name: picked });
    } catch {
      notify('Không mở được danh bạ', 'Bạn vẫn có thể gõ tên.');
    }
  };
  return (
    <>
      {sides && (
        <Pill items={sides} value={kind} set={next => set({ kind: next })} />
      )}
      <Amount
        caption={caption}
        label="Số tiền"
        value={amount}
        set={next => set({ amount: next })}
      />
      <View style={s.rows}>
        <Row first>
          <View
            style={[s.letter, { backgroundColor: colors.secondaryContainer }]}
          >
            <Text
              variant="titleSmall"
              style={{ color: colors.onSecondaryContainer }}
            >
              {name.trim().split(/\s+/).pop()?.charAt(0).toUpperCase() || '?'}
            </Text>
          </View>
          <RowInput
            value={name}
            set={next => set({ name: next })}
            placeholder={kind === 'lent' ? 'Ai vay bạn?' : 'Bạn vay ai?'}
          />
          <IconButton
            icon={({ size, color }) => <Contacts size={size} color={color} />}
            size={22}
            iconColor={colors.primary}
            accessibilityLabel="Chọn từ danh bạ"
            onPress={() => void contact()}
            style={s.contact}
          />
        </Row>
        <PickRow
          icon={EventDay}
          muted={!due}
          value={due ? 'Hạn trả ' + pretty(due) : 'Chọn hạn trả'}
          onPress={() =>
            pick(
              due,
              next => set({ due: next }),
              true,
              due ? () => set({ due: '' }) : undefined,
            )
          }
        />
        <NoteRow value={note} set={next => set({ note: next })} />
      </View>
      {!noReminder && (
        <SwitchRow
          title="Nhắc trước 1 ngày"
          value={remind}
          set={next => set({ remind: next })}
        />
      )}
      {paste && (
        <View style={s.extras}>
          <Extra icon={EditNote} label="Dán danh sách nợ" onPress={paste} />
        </View>
      )}
    </>
  );
}

const s = StyleSheet.create({
  rows: { gap: 2 },
  letter: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contact: { margin: 0, marginRight: -8 },
  extras: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
