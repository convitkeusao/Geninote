import React, { useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import {
  Chip,
  EmptyState,
  Header,
  IconButton,
  PageScroll,
} from '../../components/common';
import {
  BackArrow,
  ChevronDown,
  MagnifyingGlassIcon,
  X,
} from '../../components/common/icons/icons';
import { monthName, monthTitle } from '../../utils';
import type { HistoryFilter } from '../../utils/transactions';
import { choose } from '../../components/common/overlays/OverlayHost';
import { font, useAppTheme } from '../../theme';

const kinds = [
  ['all', 'Tất cả'],
  ['income', 'Thu'],
  ['expense', 'Chi'],
  ['debt', 'Vay nợ'],
] as const;

export default function TransactionListScreen({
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
  back?: () => void;
  menu: () => void;
  searching: boolean;
  setSearching: (on: boolean) => void;
  query: string;
  search: (text: string) => void;
  filter: HistoryFilter;
  setFilter: (value: HistoryFilter) => void;
  months: string[];
  today: string;
  empty: boolean;
  part?: string;
  showAll: () => void;
  children: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  const { kind, month } = filter;
  const box = useRef<TextInput>(null);
  useEffect(() => {
    if (!searching || query) return;
    const timer = setTimeout(() => box.current?.focus(), 100);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searching]);
  return (
    <>
      {searching ? (
        <View style={[s.search, { backgroundColor: colors.card }]}>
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
            selectionColor={colors.selection}
            cursorColor={colors.primary}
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
          {!part && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={s.kinds}
              contentContainerStyle={s.kindsBody}
            >
              {kinds.map(([value, label]) => (
                <Chip
                  key={value}
                  label={label}
                  on={kind === value}
                  onPress={() => setFilter({ ...filter, kind: value })}
                />
              ))}
            </ScrollView>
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
    marginVertical: 4,
    marginHorizontal: 16,
    paddingHorizontal: 4,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 28,
  },
  input: {
    flex: 1,
    padding: 0,
    paddingHorizontal: 4,
    ...font(),
    fontSize: 16,
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  kinds: { flexGrow: 0, width: '100%' },
  kindsBody: { gap: 8 },
});
