/** "Báo cáo": one month's spending or income, by category. */
import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Amount,
  Card,
  categoryLook,
  Chip,
  Chips,
  EmptyState,
  Header,
  Heading,
  MeterRow,
  Note,
  PageScroll,
  Ring,
} from '../../../components';
import { ChevronDown } from '../../../components/icons/icons';
import { pickMonth } from '../../../components/overlays/Overlays';
import { Entry, labels, money, monthName } from '../../../domain/domain';
import { compare, percentage, reportData } from '../utils/reportData';

/** Kept outside, so that it is still there when coming back from a category. */
export type ReportView = {
  /** Any day of the month on show. */
  date: string;
  kind: 'income' | 'expense';
};
export const thisMonth = (date: string): ReportView => ({
  date,
  kind: 'expense',
});

export function Reports({
  entries,
  view,
  setView,
  today,
  menu,
  history,
}: {
  entries: Entry[];
  view: ReportView;
  setView: (view: ReportView) => void;
  today: string;
  menu: () => void;
  history: (list: Entry[], title: string) => void;
}) {
  const { date, kind } = view;
  const { total, slices } = useMemo(
    () => reportData(entries, date, kind),
    [entries, date, kind],
  );
  const past = useMemo(
    () => compare(entries, date, kind, today),
    [entries, date, kind, today],
  );
  const incoming = kind === 'income';
  const side = incoming ? 'Đã thu' : 'Đã chi';
  const change = total - past.total;
  return (
    <>
      <Header title="Báo cáo" menu={menu} />
      <Chips>
        <Chip
          label={monthName(date, today)}
          icon={ChevronDown}
          onPress={() => pickMonth(date, next => setView({ date: next, kind }))}
        />
        <Chip
          label="Chi"
          on={!incoming}
          onPress={() => setView({ date, kind: 'expense' })}
        />
        <Chip
          label="Thu"
          on={incoming}
          onPress={() => setView({ date, kind: 'income' })}
        />
      </Chips>
      <PageScroll>
        {!slices.length ? (
          <EmptyState
            chips
            title={incoming ? 'Chưa có khoản thu nào' : 'Chưa có khoản chi nào'}
          />
        ) : (
          <>
            <Card strong>
              <View style={s.ring}>
                <Ring
                  // Another month or side draws it again.
                  key={date + kind}
                  size={252}
                  band={30}
                  label={side + ', ' + money(total)}
                  parts={slices.map(x => ({
                    key: x.category,
                    share: x.share,
                    color: categoryLook(x.category).fill,
                  }))}
                >
                  <Note>{side}</Note>
                  <Amount
                    text={money(total)}
                    unit={18}
                    maxFontSizeMultiplier={1.15}
                    adjustsFontSizeToFit
                    style={s.total}
                  />
                </Ring>
              </View>
              {!!past.total && (
                <View style={s.note}>
                  <Note>
                    {(!change
                      ? 'Bằng '
                      : (change > 0 ? 'Nhiều hơn ' : 'Ít hơn ') +
                        money(Math.abs(change)) +
                        ' so với ') + past.name}
                  </Note>
                </View>
              )}
            </Card>
            <Heading title="Theo danh mục" />
            <Card list>
              {slices.map((x, i) => (
                <MeterRow
                  key={x.category}
                  look={categoryLook(x.category)}
                  title={labels[x.category]}
                  value={money(x.amount)}
                  part={x.share}
                  share={percentage(x.share)}
                  line={i < slices.length - 1}
                  onPress={() =>
                    history(
                      x.items,
                      labels[x.category] + ' · ' + monthName(date, today),
                    )
                  }
                />
              ))}
            </Card>
          </>
        )}
      </PageScroll>
    </>
  );
}

const s = StyleSheet.create({
  ring: { alignItems: 'center' },
  total: {
    width: '100%',
    textAlign: 'center',
    fontSize: 28,
    lineHeight: 38,
    fontFamily: 'sans-serif-medium',
  },
  note: { alignItems: 'center' },
});
