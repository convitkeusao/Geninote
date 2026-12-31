import React, { useMemo, useState } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import {
  Amount,
  Button,
  Card,
  Chip,
  Chips,
  Header,
  Heading,
  InfoList,
  Logo,
  Note,
  PageScroll,
  Text,
} from '../../components/common';
import { ChevronDown } from '../../components/common/icons/icons';
import {
  choose,
  notify,
  pickMonth,
} from '../../components/common/overlays/OverlayHost';
import { row, useAppTheme } from '../../theme';
import {
  type Data,
  money,
  monthName,
  plain,
  pretty,
  signed,
} from '../../utils';
import {
  ALL_ACCOUNTS,
  buildStatement,
  statementStatus,
  statementText,
} from '../../utils/statement';
import { canSharePdf, sharePdf } from '../../api/statementService';

export function StatementScreen({
  data,
  owner,
  start,
  today,
  back,
}: {
  data: Data;
  owner?: string;
  start: string;
  today: string;
  back: () => void;
}) {
  const { colors } = useAppTheme();
  const [date, setDate] = useState(start);
  const [account, setAccount] = useState(ALL_ACCOUNTS);
  const statement = useMemo(
    () => buildStatement(data, date, account, owner),
    [data, date, account, owner],
  );
  const { from, to, rows, code, matched } = statement;
  const line = { borderColor: colors.outline };
  const [busy, setBusy] = useState(false);
  const pdf = canSharePdf();
  const exportPdf = async () => {
    setBusy(true);
    try {
      await sharePdf(statement, today);
    } catch {
      notify('Không thể tạo tệp PDF');
    } finally {
      setBusy(false);
    }
  };
  const share = () =>
    Share.share({
      title: 'Sao kê thu chi ' + monthName(date, today),
      message: statementText(statement),
    }).catch(() => notify('Không thể chia sẻ sao kê'));
  return (
    <>
      <Header title="Sao kê" back={back} />
      <Chips>
        <Chip
          label={monthName(date, today)}
          icon={ChevronDown}
          onPress={() => pickMonth(date, setDate)}
        />
        <Chip
          label={statement.account}
          icon={ChevronDown}
          onPress={() =>
            choose({
              title: 'Tài khoản',
              value: account,
              items: [
                { value: ALL_ACCOUNTS, title: 'Tất cả tài khoản' },
                ...plain(data).map(w => ({ value: w.id, title: w.name })),
              ],
              set: setAccount,
            })
          }
        />
      </Chips>
      <PageScroll>
        <Card strong>
          <View style={s.brand}>
            <Logo size={32} />
            <View style={s.grow}>
              <Text variant="titleMedium">Sao kê thu chi</Text>
              <Note>{pretty(from) + ' – ' + pretty(to)}</Note>
            </View>
          </View>
          <View>
            <Note>
              {to > today ? 'Số dư cuối kỳ (tạm tính)' : 'Số dư cuối kỳ'}
            </Note>
            <Amount
              text={money(statement.closing)}
              unit={20}
              variant="headlineLarge"
              maxFontSizeMultiplier={1.15}
              adjustsFontSizeToFit
            />
          </View>
        </Card>
        <InfoList
          rows={[
            ['Người lập', owner],
            ['Số dư đầu kỳ', money(statement.opening)],
            ['Tổng thu', '+' + money(statement.income)],
            ['Tổng chi', '−' + money(statement.expense)],
          ]}
        />
        <Heading title={'Giao dịch (' + rows.length + ')'} />
        <Card list>
          {rows.length ? (
            rows.map((r, i) => (
              <View
                key={r.id}
                accessible
                accessibilityLabel={[
                  pretty(r.date),
                  r.title,
                  signed(r.amount, r.incoming),
                  'còn ' + money(r.left),
                ].join(', ')}
                style={[s.row, i > 0 && [s.line, line]]}
              >
                <Text
                  variant="bodyMedium"
                  style={[s.date, { color: colors.onSplashMuted }]}
                >
                  {pretty(r.date.slice(5))}
                </Text>
                <Text
                  variant="bodyMedium"
                  numberOfLines={2}
                  style={[s.grow, { color: colors.onSplash }]}
                >
                  {r.title}
                </Text>
                <View style={s.end}>
                  <Amount
                    text={signed(r.amount, r.incoming)}
                    variant="labelLarge"
                  />
                  <Text
                    variant="labelMedium"
                    style={{ color: colors.onSplashMuted }}
                  >
                    {'Còn ' + money(r.left)}
                  </Text>
                </View>
              </View>
            ))
          ) : (
            <View style={s.row}>
              <Note>Không có giao dịch trong kỳ</Note>
            </View>
          )}
        </Card>
        <Heading title="Đối chiếu" />
        <InfoList
          rows={[
            ['Trạng thái', !matched && statementStatus(statement), true],
            ['Mã đối chiếu', code],
          ]}
        />
        {pdf && (
          <Button
            big
            busy={busy}
            title="Xuất PDF"
            onPress={exportPdf}
            style={s.share}
          />
        )}
        <Button
          big
          kind={pdf ? 'outline' : 'main'}
          title="Chia sẻ dạng chữ"
          onPress={share}
          style={s.share}
        />
      </PageScroll>
    </>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  brand: { ...row },
  row: {
    ...row,
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  line: { borderTopWidth: StyleSheet.hairlineWidth },
  date: { minWidth: 40 },
  end: { alignItems: 'flex-end', gap: 2 },
  share: {
    marginHorizontal: 16,
    marginTop: 8,
    minHeight: 52,
    borderRadius: 26,
  },
});
