/** A pasted or typed list of debts, then a review of every line. */
import React, { useEffect, useState } from 'react';
import { Keyboard, StyleSheet, TextInput, View } from 'react-native';
import { IconButton, Text, TouchableRipple } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Data, money, pretty } from '../../../domain/domain';
import { DebtNote, parseDebtNotes } from '../utils/debtNotes';
import { DebtKind, addDebtNotes } from '../utils/debts';
import { Check, PenLine, Refresh } from '../../../components/icons/icons';
import { notify } from '../../../components/overlays/Overlays';
import { FormScroll } from '../../../components/ui/FormScroll';
import { KeyboardRoom } from '../../../components/ui/KeyboardRoom';
import { PageHeader } from '../../../components/ui/PageHeader';
import { DebtForm } from './DebtForm';
import { debtSides } from '../utils/debtLabels';
import { Pill } from '../../../components/ui/Pill';
import { PageFooter } from '../../../components/ui/PageFooter';
import { useAppTheme } from '../../../theme';
import { useUnsaved } from '../../../hooks/unsaved';

type Draft = DebtNote & { keep: boolean };
/** What the line says next to the side: the due date, or why it needs a look. */
const state = (x: Draft) =>
  x.paid
    ? 'đã trả'
    : x.repay
    ? 'trả bớt'
    : !x.due
    ? 'chưa rõ hạn'
    : pretty(x.due.slice(5)) + (x.sure ? '' : ' · xem lại');

/** Only the ticked lines are saved. */
export default function NoteImport({
  data,
  start,
  back,
  onBack,
  save,
}: {
  data: Data;
  /** The side for lines that do not say who owes whom. */
  start: DebtKind;
  back: () => void;
  /** Lets the phone's back key close the line being edited first. */
  onBack: (close?: () => void) => void;
  save: (data: Data, count: number) => void;
}) {
  const { colors } = useAppTheme();
  const { top } = useSafeAreaInsets();
  const [text, setText] = useState('');
  const [side, setSide] = useState(start);
  const [drafts, setDrafts] = useState<Draft[]>();
  const [skipped, setSkipped] = useState<string[]>([]);
  const [editing, setEditing] = useState<Draft>();
  useUnsaved(text, drafts);
  useEffect(() => {
    onBack(editing && (() => setEditing(undefined)));
    return () => onBack();
  }, [editing, onBack]);
  const muted = { color: colors.onSurfaceVariant };

  function understand(source: string) {
    Keyboard.dismiss();
    const result = parseDebtNotes(source, side);
    if (!result.notes.length) {
      return notify(
        'Chưa thấy khoản nợ nào',
        'Mỗi dòng cần có tên và số tiền, ví dụ “Nam nợ 200k”.',
      );
    }
    setSkipped(result.skipped);
    setDrafts(result.notes.map(x => ({ ...x, keep: !x.paid && x.clear })));
  }
  const change = (id: string, part: Partial<Draft>) =>
    setDrafts(list => list?.map(x => (x.id === id ? { ...x, ...part } : x)));
  function finish() {
    const kept = drafts?.filter(x => x.keep) ?? [];
    if (!kept.length) return notify('Hãy chọn ít nhất một khoản');
    if (kept.some(x => !x.name.trim() || !x.amount))
      return notify('Còn khoản chưa đủ', 'Chạm bút để điền tên và số tiền.');
    try {
      save(addDebtNotes(data, kept), kept.length);
    } catch (error) {
      notify(
        'Chưa lưu được',
        error instanceof Error ? error.message : undefined,
      );
    }
  }
  if (editing)
    return (
      <DebtForm
        title="Sửa khoản nợ"
        button="Xong"
        noReminder
        back={() => setEditing(undefined)}
        start={{
          kind: editing.kind,
          name: editing.name,
          amount: String(editing.amount || ''),
          due: editing.due || '',
          note: editing.note,
          remind: true,
        }}
        done={x => {
          change(editing.id, {
            kind: x.kind,
            name: x.name.trim(),
            amount: Number(x.amount),
            due: x.due || undefined,
            note: x.note.trim(),
            sure: true,
            keep: true,
          });
          setEditing(undefined);
        }}
      />
    );
  const count = drafts?.filter(x => x.keep).length ?? 0;
  return (
    <KeyboardRoom above={top} style={s.grow}>
      <PageHeader title="Dán danh sách nợ" back={back} />
      <FormScroll contentStyle={s.content}>
        {drafts && (
          <View
            style={[s.paper, { backgroundColor: colors.surfaceContainerHigh }]}
          >
            <View
              style={[
                s.sheet,
                { backgroundColor: colors.surfaceContainerLowest },
              ]}
            >
              {[44, 36, 44, 36, 44].map((width, i) => (
                <View
                  key={i}
                  style={[
                    s.ink,
                    { width, backgroundColor: colors.outlineVariant },
                  ]}
                />
              ))}
            </View>
            <View style={s.copy}>
              <Text variant="titleMedium">
                {'Đã tách được ' + drafts.length + ' khoản'}
              </Text>
              <Text variant="bodySmall" style={muted}>
                Kiểm tra lại trước khi lưu
              </Text>
            </View>
            <IconButton
              icon={Refresh}
              size={24}
              style={s.again}
              iconColor={colors.onSurfaceVariant}
              accessibilityLabel="Làm lại"
              onPress={() => setDrafts(undefined)}
            />
          </View>
        )}
        {drafts ? (
          <>
            <View
              style={[s.list, { backgroundColor: colors.surfaceContainerLow }]}
            >
              {drafts.map(x => (
                <TouchableRipple
                  key={x.id}
                  onPress={() => change(x.id, { keep: !x.keep })}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: x.keep }}
                  accessibilityLabel={x.name + ', ' + money(x.amount)}
                >
                  <View style={s.row}>
                    <View style={s.tick}>
                      <View
                        style={[
                          s.box,
                          {
                            borderColor: x.keep
                              ? colors.primary
                              : colors.onSurfaceVariant,
                          },
                          x.keep && { backgroundColor: colors.primary },
                        ]}
                      >
                        {x.keep && <Check size={16} color={colors.onPrimary} />}
                      </View>
                    </View>
                    <View style={s.grow}>
                      <Text variant="bodyLarge" numberOfLines={1}>
                        {x.name}
                      </Text>
                      <Text
                        variant="bodySmall"
                        numberOfLines={1}
                        style={
                          x.sure && (x.due || x.repay || x.paid)
                            ? muted
                            : { color: colors.error }
                        }
                      >
                        {(x.kind === 'lent' ? 'Họ nợ mình' : 'Mình nợ') +
                          ' · ' +
                          state(x)}
                      </Text>
                    </View>
                    <Text variant="labelLarge">{money(x.amount)}</Text>
                    <IconButton
                      icon={PenLine}
                      size={20}
                      style={s.pen}
                      iconColor={colors.onSurfaceVariant}
                      accessibilityLabel={'Sửa ' + x.name}
                      onPress={() => setEditing(x)}
                    />
                  </View>
                </TouchableRipple>
              ))}
            </View>
            {!!skipped.length && (
              <Text variant="bodySmall" style={[s.note, muted]}>
                {'Bỏ qua ' +
                  skipped.length +
                  ' dòng không thấy số tiền: ' +
                  skipped.slice(0, 5).join('; ')}
              </Text>
            )}
          </>
        ) : (
          <>
            <TextInput
              accessibilityLabel="Nội dung sổ nợ"
              multiline
              value={text}
              onChangeText={setText}
              placeholder={
                'Mỗi dòng một khoản:\n\nNam nợ 200k tiền cơm\nMượn chị Hoa 1tr5, hẹn 20/12\nTuấn 300k'
              }
              placeholderTextColor={colors.onSurfaceVariant}
              selectionColor={colors.primaryContainer}
              cursorColor={colors.primary}
              textAlignVertical="top"
              maxLength={8000}
              style={[
                s.text,
                {
                  backgroundColor: colors.surfaceContainerHighest,
                  color: colors.onSurface,
                },
              ]}
            />
            <Text variant="bodySmall" style={[s.note, muted]}>
              Dòng không ghi rõ ai nợ ai thì tính là:
            </Text>
            <Pill items={debtSides} value={side} set={setSide} />
          </>
        )}
      </FormScroll>
      {drafts ? (
        <PageFooter title={'Lưu ' + count + ' khoản'} onPress={finish} />
      ) : (
        <PageFooter title="Tách khoản nợ" onPress={() => understand(text)} />
      )}
    </KeyboardRoom>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  content: {
    gap: 16,
    paddingTop: 12,
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  paper: {
    minHeight: 104,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderRadius: 16,
    paddingLeft: 12,
    paddingRight: 4,
    paddingVertical: 12,
  },
  sheet: {
    width: 64,
    height: 80,
    borderRadius: 8,
    gap: 9,
    paddingTop: 14,
    paddingLeft: 10,
  },
  ink: { height: 3, borderRadius: 2 },
  copy: { flex: 1, gap: 2 },
  again: { width: 48, height: 48, margin: 0 },
  list: { borderRadius: 16, paddingVertical: 4, overflow: 'hidden' },
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingLeft: 12,
    paddingRight: 6,
    paddingVertical: 8,
  },
  tick: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  box: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // The 40dp button puts its pen 12dp after the amount, as drawn.
  pen: { width: 40, height: 40, margin: 0, marginLeft: -10 },
  note: { paddingHorizontal: 8 },
  text: {
    minHeight: 220,
    maxHeight: 360,
    borderRadius: 16,
    padding: 16,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 0.5,
    fontFamily: 'sans-serif',
  },
});
