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
  ProgressRow,
  Note,
  PageScroll,
  RingChart,
} from '../../components/common';
import { ChevronDown, Document } from '../../components/common/icons/icons';
import { pickMonth } from '../../components/common/overlays/OverlayHost';
import { Entry, labels, money, monthName } from '../../utils';
import {
  compare,
  percentage,
  reportData,
  type ReportView,
} from '../../utils/reportData';

export function ReportsScreen({
  entries,
  view,
  setView,
  today,
  menu,
  history,
  statement,
}: {
  entries: Entry[];
  view: ReportView;
  setView: (view: ReportView) => void;
  today: string;
  menu: () => void;
  history: (list: Entry[], title: string) => void;
  statement?: () => void;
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
      <Header
        title="Báo cáo"
        menu={menu}
        actions={
          statement && [
            { icon: Document, label: 'Xem sao kê', onPress: statement },
          ]
        }
      />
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
            <Card>
              <View style={s.ring}>
                <RingChart
                  key={date + kind}
                  size={240}
                  band={24}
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
                    unit={16}
                    variant="headlineSmall"
                    maxFontSizeMultiplier={1.15}
                    adjustsFontSizeToFit
                    style={s.total}
                  />
                </RingChart>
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
              {slices.map(x => (
                <ProgressRow
                  key={x.category}
                  look={categoryLook(x.category)}
                  title={labels[x.category]}
                  value={money(x.amount)}
                  part={x.share}
                  share={percentage(x.share)}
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
  total: { width: '100%', textAlign: 'center' },
  note: { alignItems: 'center' },
});
