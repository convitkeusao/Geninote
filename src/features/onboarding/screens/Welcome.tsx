/**
 * First-run screens from the Figma page "3. Màn hình – Đợt 1", row 2:
 * 00a–00c "Chào mừng" (three pages), 00c2 "Đăng nhập Google" and
 * 00d "Tạo ví".
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import {
  Donut,
  Handshake,
  LockKeyhole,
  Mic,
  Rocket,
  Wallet,
  type AppIcon,
} from '../../../components/icons/icons';
import { useAppTheme } from '../../../theme';
import { Block } from '../components/Block';
import { FeatureGrid } from '../components/FeatureGrid';
import { Stage } from '../components/Stage';

const PAGES = 3;

/** Page dots: the current page is a 24dp pill, the others 8dp dots. */
function Dots({ page }: { page: number }) {
  const { colors } = useAppTheme();
  return (
    <View
      accessible
      accessibilityLabel={`Trang ${page + 1} trên ${PAGES}`}
      style={s.dots}
    >
      {Array.from({ length: PAGES }, (_, i) => (
        <View
          key={i}
          style={[
            s.dot,
            i === page && s.dotActive,
            {
              backgroundColor:
                i === page ? colors.primary : colors.outlineVariant,
            },
          ]}
        />
      ))}
    </View>
  );
}

const features: [AppIcon, string][][] = [
  [
    [Mic, 'Ghi bằng giọng nói'],
    [Handshake, 'Sổ nợ hai chiều'],
  ],
  [
    [Donut, 'Ngân sách tháng'],
    [LockKeyhole, 'Khóa mã PIN'],
  ],
];

export default function Welcome({
  page,
  onNext,
}: {
  page: number;
  onNext: () => void;
}) {
  const { colors } = useAppTheme();
  const picture = [
    <Block
      key="hello"
      shape="Cookie"
      size={260}
      icon={Wallet}
      iconSize={104}
      tone="primary"
    />,
    <FeatureGrid key="features" />,
    <Block
      key="ready"
      shape="Sunny"
      size={260}
      icon={Rocket}
      iconSize={104}
      tone="secondary"
    />,
  ][page];
  return (
    <Stage picture={picture} gap={page === 1 ? 16 : 12}>
      <Dots page={page} />
      <Text variant="headlineMedium" style={s.bold}>
        {['Xin chào, bạn!', 'Đủ tính năng bạn cần:', 'Sẵn sàng chưa?'][page]}
      </Text>
      {page === 1 ? (
        <View style={s.chips}>
          {features.map((line, i) => (
            <View key={i} style={s.chipRow}>
              {line.map(([Glyph, label]) => (
                <View
                  key={label}
                  style={[
                    s.chip,
                    { backgroundColor: colors.surfaceContainerLowest },
                  ]}
                >
                  <Glyph size={20} color={colors.primary} />
                  <Text
                    variant="labelLarge"
                    textBreakStrategy="simple"
                    style={s.shrink}
                  >
                    {label}
                  </Text>
                </View>
              ))}
            </View>
          ))}
        </View>
      ) : (
        <Text
          variant="bodyLarge"
          style={[s.lead, { color: colors.onSurfaceVariant }]}
        >
          {page === 0
            ? 'Đây là sổ thu chi nhỏ gọn của riêng bạn.'
            : 'Tạo ví đầu tiên chỉ mất 1 phút.'}
        </Text>
      )}
      <Button
        mode="contained"
        onPress={onNext}
        contentStyle={s.big}
        labelStyle={s.label}
        children={page >= PAGES - 1 ? 'Bắt đầu' : 'Tiếp tục'}
      />
    </Stage>
  );
}

const s = StyleSheet.create({
  shrink: { flexShrink: 1 },
  // M3/headline/medium-bold in the Figma file.
  bold: { fontWeight: '700' },
  lead: { paddingBottom: 20 },
  // 8dp under the title instead of the sheet's 16, and room above the button.
  chips: { gap: 12, marginTop: -8, paddingBottom: 16 },
  chipRow: { flexDirection: 'row', gap: 8 },
  // As wide as its text: the two rows do not line up on purpose.
  chip: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 12,
    paddingLeft: 10,
    paddingRight: 12,
    paddingVertical: 10,
  },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotActive: { width: 24 },
  big: { height: 56 },
  // M3/title/medium, as the Figma buttons use.
  label: { fontSize: 16, lineHeight: 24, letterSpacing: 0.15 },
});
