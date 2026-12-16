/** One transaction and one transfer, in the style of "20 · Chi tiết ngân sách". */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import {
  ArrowDownLeft,
  ArrowUpRight,
  EditNote,
  EventDay,
  PenLine,
  ReceiptText,
  Repeat,
  SyncAlt,
  Trash,
  Wallet,
  type AppIcon,
} from '../../../components/icons/icons';
import {
  type Entry,
  fullDate,
  labels,
  money,
  plus,
} from '../../../domain/domain';
import { FormRow } from '../../../components/ui/FormRow';
import { LeadingIcon } from '../../../components/ui/LeadingIcon';
import { PageHeader } from '../../../components/ui/PageHeader';
import { ReceiptImage } from '../components/ReceiptImage';
import { categoryIcons } from '../../../components/ui/categoryIcons';
import { useAppTheme } from '../../../theme';

type Row = { icon: AppIcon; label: string; value?: string };

function Page({
  title,
  back,
  edit,
  remove,
  icon,
  label,
  amount,
  color,
  rows,
  children,
}: {
  title: string;
  back: () => void;
  edit?: () => void;
  remove: () => void;
  icon: AppIcon;
  label: string;
  amount: string;
  color?: string;
  /** Those without a value are left out. */
  rows: Row[];
  children?: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  return (
    <View>
      <PageHeader
        title={title}
        back={back}
        actions={[
          ...(edit ? [{ icon: PenLine, label: 'Sửa', onPress: edit }] : []),
          { icon: Trash, label: 'Xóa', onPress: remove },
        ]}
      />
      <View style={s.content}>
        <View
          style={[s.summary, { backgroundColor: colors.surfaceContainerHigh }]}
        >
          <View style={s.line}>
            <LeadingIcon icon={icon} />
            <Text variant="bodyMedium" style={s.grow}>
              {label}
            </Text>
          </View>
          <Text
            variant="headlineLarge"
            numberOfLines={1}
            adjustsFontSizeToFit
            style={{ color: color ?? colors.onSurface }}
          >
            {amount}
          </Text>
        </View>
        <View style={[s.list, { backgroundColor: colors.surfaceContainerLow }]}>
          {rows.map(
            row =>
              !!row.value && (
                <FormRow
                  key={row.label}
                  icon={row.icon}
                  label={row.label}
                  value={row.value}
                  chevron={false}
                />
              ),
          )}
        </View>
        {children}
      </View>
    </View>
  );
}

const repeats = {
  daily: 'Hằng ngày',
  weekly: 'Hằng tuần',
  monthly: 'Hằng tháng',
  yearly: 'Hằng năm',
};

export function EntryDetail({
  entry: e,
  wallet,
  back,
  edit,
  remove,
  openImage,
}: {
  entry: Entry;
  wallet: string;
  back: () => void;
  edit: () => void;
  remove: () => void;
  openImage: () => void;
}) {
  const { colors } = useAppTheme();
  const incoming = plus(e);
  // Older versions could attach a PDF, which has no preview.
  const pdf = e.attachment?.endsWith('.pdf');
  return (
    <Page
      title="Chi tiết giao dịch"
      back={back}
      edit={edit}
      remove={remove}
      icon={categoryIcons[e.category] || ReceiptText}
      label={labels[e.category]}
      amount={(incoming ? '+' : '−') + money(e.amount)}
      color={incoming ? colors.primary : undefined}
      rows={[
        { icon: Wallet, label: 'Ví', value: wallet },
        { icon: EventDay, label: 'Ngày', value: fullDate(e.date) },
        {
          icon: Repeat,
          label: 'Lặp lại',
          value: e.repeat && repeats[e.repeat],
        },
        { icon: EditNote, label: 'Ghi chú', value: e.note.trim() },
        {
          icon: ReceiptText,
          label: 'Đính kèm',
          value: pdf ? 'Tệp PDF' : undefined,
        },
      ]}
    >
      {!!e.attachment && !pdf && (
        <TouchableRipple
          borderless
          onPress={openImage}
          accessibilityLabel="Xem ảnh đính kèm"
          style={s.image}
        >
          <ReceiptImage uri={e.attachment} style={s.image} resizeMode="cover" />
        </TouchableRipple>
      )}
    </Page>
  );
}

export function TransferDetail({
  from,
  to,
  amount,
  date,
  note,
  back,
  remove,
}: {
  from: string;
  to: string;
  amount: number;
  date: string;
  note: string;
  back: () => void;
  remove: () => void;
}) {
  return (
    <Page
      title="Chi tiết chuyển tiền"
      back={back}
      remove={remove}
      icon={SyncAlt}
      label="Chuyển tiền"
      amount={money(amount)}
      rows={[
        { icon: ArrowUpRight, label: 'Từ ví', value: from },
        { icon: ArrowDownLeft, label: 'Đến ví', value: to },
        { icon: EventDay, label: 'Ngày', value: fullDate(date) },
        { icon: EditNote, label: 'Ghi chú', value: note },
      ]}
    />
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  content: { gap: 16, paddingTop: 8, paddingHorizontal: 16 },
  summary: { gap: 6, borderRadius: 16, padding: 16 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  list: { borderRadius: 16, paddingVertical: 4, overflow: 'hidden' },
  image: { width: '100%', height: 220, borderRadius: 16 },
});
