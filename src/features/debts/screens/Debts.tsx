/** Figma row "Sổ nợ": 17 Sổ nợ, 17b trống, 17c Chi tiết and 17d Thêm khoản nợ. */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Text, TouchableRipple } from 'react-native-paper';
import { EditNote, Plus } from '../../../components/icons/icons';
import {
  Data,
  Wallet,
  balance,
  dueText,
  money,
  pretty,
} from '../../../domain/domain';
import { DebtKind, debtProgress } from '../utils/debts';
import { EmptyState } from '../../../components/ui/EmptyState';
import { LetterAvatar } from '../../../components/ui/LetterAvatar';
import { buttonIcon } from '../../../components/ui/buttonIcon';
import { PageHeader } from '../../../components/ui/PageHeader';
import { ProgressLinear } from '../../../components/ui/ProgressLinear';
import { Pill } from '../../../components/ui/Pill';
import { componentSize, useAppTheme } from '../../../theme';
import { GroupTitle } from '../../../components/ui/GroupTitle';
import { isLate, toneOf, short, debtSides } from '../utils/debtLabels';

function Person({
  data,
  wallet: w,
  today,
  onPress,
}: {
  data: Data;
  wallet: Wallet;
  today: string;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();
  const left = Math.abs(balance(data, w));
  const { paid, total } = debtProgress(data, w);
  const late = !!left && isLate(w, today);
  const muted = { color: colors.onSurfaceVariant };
  const detail = !left
    ? 'Đã trả hết'
    : !w.due
    ? w.note
    : late
    ? dueText(w.due, today) + ' (' + pretty(w.due.slice(5)) + ')'
    : 'Hạn ' +
      pretty(w.due.slice(5)) +
      ' · ' +
      dueText(w.due, today).toLowerCase();
  return (
    <TouchableRipple
      onPress={onPress}
      accessibilityLabel={[w.name, money(left), detail]
        .filter(Boolean)
        .join(', ')}
    >
      <View style={s.person}>
        <LetterAvatar name={w.name} tone={late ? 'error' : toneOf(w)} />
        <View style={s.copy}>
          <View style={s.line}>
            <Text variant="bodyLarge" numberOfLines={1} style={s.grow}>
              {w.name}
            </Text>
            <Text variant="labelLarge">{money(left)}</Text>
          </View>
          {(!!detail || paid > 0) && (
            <View style={s.line}>
              <Text
                variant="bodySmall"
                numberOfLines={1}
                style={[s.grow, late ? { color: colors.error } : muted]}
              >
                {detail}
              </Text>
              {!!left && paid > 0 && (
                <Text
                  variant="bodySmall"
                  textBreakStrategy="simple"
                  style={muted}
                >
                  {'đã trả ' + short(paid) + '/' + short(total)}
                </Text>
              )}
            </View>
          )}
          {!!left && paid > 0 && (
            <ProgressLinear value={paid / total} tone="normal" />
          )}
        </View>
      </View>
    </TouchableRipple>
  );
}

/** 17 · Sổ nợ, and 17b when nobody is on this side. */
export function DebtBook({
  data,
  today,
  side,
  setSide,
  back,
  open,
  add,
  paste,
}: {
  data: Data;
  today: string;
  side: DebtKind;
  setSide: (side: DebtKind) => void;
  back: () => void;
  open: (wallet: Wallet) => void;
  add: () => void;
  paste: () => void;
}) {
  const { colors } = useAppTheme();
  const left = (w: Wallet) => Math.abs(balance(data, w));
  const people = data.wallets
    .filter(w => w.kind === side)
    .sort(
      (a, b) =>
        (a.due ?? '9999').localeCompare(b.due ?? '9999') || left(b) - left(a),
    );
  const unpaid = people.filter(left);
  const late = unpaid.filter(w => isLate(w, today));
  const groups: [string, Wallet[]][] = [
    ['Quá hạn', late],
    ['Sắp đến hạn', unpaid.filter(w => w.due && !isLate(w, today))],
    ['Không đặt hạn', unpaid.filter(w => !w.due)],
    ['Đã trả hết', people.filter(w => !left(w))],
  ];
  const lent = side === 'lent';
  return (
    <View style={s.page}>
      <PageHeader
        title="Sổ nợ"
        back={back}
        actions={
          people.length
            ? [{ icon: Plus, label: 'Thêm khoản nợ', onPress: add }]
            : []
        }
      />
      <View style={s.content}>
        <Pill items={debtSides} value={side} set={setSide} />
        {people.length > 0 && (
          <View
            style={[s.card, { backgroundColor: colors.surfaceContainerHigh }]}
          >
            <Text variant="bodyMedium">
              {lent ? 'Tổng họ nợ mình' : 'Tổng mình nợ'}
            </Text>
            <Text
              variant="headlineLarge"
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {money(unpaid.reduce((n, w) => n + left(w), 0))}
            </Text>
            <Text
              variant="bodySmall"
              style={[s.count, { color: colors.onSurfaceVariant }]}
            >
              {unpaid.length +
                ' người' +
                (late.length ? ' · ' + late.length + ' khoản quá hạn' : '')}
            </Text>
          </View>
        )}
        {groups.map(
          ([title, list]) =>
            list.length > 0 && (
              <React.Fragment key={title}>
                <GroupTitle title={title} />
                <View
                  style={[
                    s.list,
                    { backgroundColor: colors.surfaceContainerLow },
                  ]}
                >
                  {list.map(w => (
                    <Person
                      key={w.id}
                      data={data}
                      wallet={w}
                      today={today}
                      onPress={() => open(w)}
                    />
                  ))}
                </View>
              </React.Fragment>
            ),
        )}
      </View>
      {!people.length && (
        <>
          <EmptyState
            title={lent ? 'Chưa ai nợ bạn' : 'Bạn không nợ ai'}
            hint={
              'Ghi lại khoản ' +
              (lent ? 'cho vay' : 'đi vay') +
              ' để app nhắc khi đến hạn.'
            }
          />
          <View style={s.emptyFooter}>
            <Button
              mode="contained"
              onPress={add}
              contentStyle={s.big}
              labelStyle={s.label}
              children="Thêm khoản nợ"
            />
            <Button
              mode="contained-tonal"
              icon={buttonIcon(EditNote)}
              onPress={paste}
              contentStyle={s.big}
              labelStyle={s.label}
              children="Dán danh sách nợ"
            />
          </View>
        </>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  page: { flexGrow: 1 },
  content: { gap: 16, paddingTop: 12, paddingHorizontal: 16 },
  card: {
    minHeight: componentSize.card,
    gap: 4,
    borderRadius: 16,
    padding: 16,
  },
  count: { marginTop: 'auto' },
  list: { borderRadius: 16, paddingVertical: 4, overflow: 'hidden' },
  person: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  copy: { flex: 1, gap: 4 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  big: { height: 56 },
  label: { fontSize: 16, lineHeight: 24, letterSpacing: 0.15 },
  // The page already leaves 24dp under its content.
  emptyFooter: { gap: 8, paddingHorizontal: 24, marginBottom: -16 },
});
