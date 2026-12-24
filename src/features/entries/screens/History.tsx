/** "Giao dịch": a month and a kind to choose, search behind an icon, and the days below. */
import React, { useEffect, useRef } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import {
  Chip,
  EmptyState,
  Header,
  IconButton,
  PageScroll,
} from '../../../components';
import {
  BackArrow,
  ChevronDown,
  MagnifyingGlassIcon,
  X,
} from '../../../components/icons/icons';
import { monthName, monthTitle } from '../../../domain/domain';
import { choose } from '../../../components/overlays/Overlays';
import { useAppTheme } from '../../../theme';
import { shade } from '../../../theme/colors';

export type HistoryFilter = {
  kind: 'all' | 'income' | 'expense';
  /** "2026-12", or empty for every month. */
  month: string;
};
export const noFilter = (month = ''): HistoryFilter => ({ kind: 'all', month });
const kinds = [
  ['all', 'Tất cả'],
  ['income', 'Thu'],
  ['expense', 'Chi'],
] as const;

export default function History({
  back,
  menu,
  searching,
  setSearching,
  query,
  search,
  filter,
  setFilter,
  months,
  today,
  empty,
  part,
  showAll,
  children,
}: {
  /** Only when the page was opened from another one. */
  back?: () => void;
  menu: () => void;
  /** The search box stands in place of the title and the filters. */
  searching: boolean;
  setSearching: (on: boolean) => void;
  query: string;
  search: (text: string) => void;
  filter: HistoryFilter;
  setFilter: (value: HistoryFilter) => void;
  /** Months that have entries, newest first. */
  months: string[];
  today: string;
  /** Nothing is written down yet. */
  empty: boolean;
  /** What the list is, when it was opened from a report or from Home and is only a part. */
  part?: string;
  showAll: () => void;
  children: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  const { kind, month } = filter;
  const box = useRef<TextInput>(null);
  useEffect(() => {
    if (!searching || query) return;
    // autoFocus is lost here: Android moves the focus when the button pressed goes away.
    const timer = setTimeout(() => box.current?.focus(), 100);
    return () => clearTimeout(timer);
    // Only when the box opens, not each time it is emptied.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searching]);
  return (
    <>
      {searching ? (
        <View style={[s.search, shade, { backgroundColor: colors.card }]}>
          <IconButton
            icon={BackArrow}
            label="Đóng tìm kiếm"
            onPress={() => setSearching(false)}
          />
          <TextInput
            ref={box}
            accessibilityLabel="Tìm giao dịch"
            value={query}
            onChangeText={search}
            maxLength={160}
            placeholder="Tìm giao dịch"
            placeholderTextColor={colors.onSplashMuted}
            selectionColor={colors.splashField}
            cursorColor={colors.onSplash}
            style={[s.input, { color: colors.onSplash }]}
          />
          {!!query && (
            <IconButton
              icon={X}
              label="Xóa từ khóa"
              onPress={() => search('')}
            />
          )}
        </View>
      ) : (
        <Header
          title="Giao dịch"
          back={back}
          menu={menu}
          actions={[
            {
              icon: MagnifyingGlassIcon,
              label: 'Tìm giao dịch',
              onPress: () => setSearching(true),
            },
          ]}
        />
      )}
      {!searching && (
        <View style={s.filters}>
          {part ? (
            <Chip
              label={part}
              hint={'Bỏ lọc ' + part}
              icon={X}
              onPress={showAll}
            />
          ) : (
            <Chip
              label={month ? monthName(month, today) : 'Mọi tháng'}
              icon={ChevronDown}
              onPress={() =>
                choose({
                  title: 'Chọn tháng',
                  items: ['', ...months].map(value => ({
                    value,
                    title: value ? monthTitle(value) : 'Mọi tháng',
                  })),
                  value: month,
                  set: value => setFilter({ ...filter, month: value }),
                })
              }
            />
          )}
          {/* A part is chosen already; there is no more to sort out. */}
          {!part && (
            <View style={s.kinds}>
              {kinds.map(([value, label]) => (
                <Chip
                  key={value}
                  label={label}
                  on={kind === value}
                  onPress={() => setFilter({ ...filter, kind: value })}
                />
              ))}
            </View>
          )}
        </View>
      )}
      <PageScroll>
        {empty ? (
          <EmptyState title="Chưa có giao dịch" chips={!searching} />
        ) : (
          children
        )}
      </PageScroll>
    </>
  );
}

const s = StyleSheet.create({
  search: {
    height: 56,
    marginTop: 12,
    marginBottom: 4,
    marginHorizontal: 24,
    paddingHorizontal: 4,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 28,
  },
  input: {
    flex: 1,
    padding: 0,
    paddingHorizontal: 4,
    fontSize: 16,
    fontFamily: 'sans-serif',
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 8,
  },
  kinds: { flexDirection: 'row', gap: 8 },
});
