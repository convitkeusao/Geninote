/** Figma "28 · Trợ giúp & giới thiệu". */
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import {
  Backup,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Donut,
  EditNote,
  LockKeyhole,
  Wallet,
} from '../../../components/icons/icons';
import { Bold } from '../../../components/ui/Bold';
import { LeadingIcon } from '../../../components/ui/LeadingIcon';
import { PageHeader } from '../../../components/ui/PageHeader';
import { GroupTitle } from '../../../components/ui/GroupTitle';
import { useAppTheme } from '../../../theme';
import { Shape } from '../../../components/ui/shapes';

// Each guide is the way there, as the names of what to tap.
const guides = [
  {
    icon: EditNote,
    title: 'Ghi thu chi',
    steps: ['Trang chủ', '+', 'Ghi giao dịch'],
  },
  {
    icon: Wallet,
    title: 'Quản lý ví',
    steps: ['Cá nhân', 'Ví của tôi'],
  },
  { icon: Donut, title: 'Đặt ngân sách', steps: ['Ngân sách', '+'] },
  {
    icon: Backup,
    title: 'Sao lưu dữ liệu',
    steps: ['Cá nhân', 'Cài đặt', 'Dữ liệu & sao lưu'],
    note: 'Bản sao lưu không gồm ảnh đính kèm.',
  },
];

export default function Help({ back }: { back: () => void }) {
  const { colors } = useAppTheme();
  const [open, setOpen] = useState<string | undefined>(guides[0].title);
  const muted = colors.onSurfaceVariant;
  const low = { backgroundColor: colors.surfaceContainerLow };
  return (
    <View>
      <PageHeader title="Trợ giúp & giới thiệu" back={back} />
      <View style={s.content}>
        <View style={[s.app, { backgroundColor: colors.surfaceContainerHigh }]}>
          <View style={s.logo}>
            <View style={StyleSheet.absoluteFill}>
              <Shape name="Cookie" size={56} color={colors.primaryContainer} />
            </View>
            <Wallet size={28} color={colors.onPrimaryContainer} />
          </View>
          <View style={s.copy}>
            <Bold variant="titleLargeBold" children="Chi tiêu" />
            <Text variant="bodyMedium" style={{ color: muted }}>
              Phiên bản 1.0
            </Text>
          </View>
        </View>
        <View style={s.heading}>
          <GroupTitle title="Hướng dẫn nhanh" />
        </View>
        <View style={[s.list, low]}>
          {guides.map(({ icon, title, steps, note }) => {
            const on = open === title;
            const Arrow = on ? ChevronUp : ChevronDown;
            return (
              <TouchableRipple
                key={title}
                onPress={() => setOpen(on ? undefined : title)}
                accessibilityRole="button"
                accessibilityState={{ expanded: on }}
              >
                <View style={s.guide}>
                  <View style={s.line}>
                    <LeadingIcon icon={icon} />
                    <Text variant="bodyLarge" style={s.grow}>
                      {title}
                    </Text>
                    <Arrow size={24} color={muted} />
                  </View>
                  {on && (
                    <View style={s.steps}>
                      {steps.map((step, i) => (
                        <React.Fragment key={step}>
                          {i > 0 && <ChevronRight size={16} color={muted} />}
                          <View
                            style={[
                              s.step,
                              {
                                backgroundColor: colors.surfaceContainerHighest,
                              },
                            ]}
                          >
                            <Text variant="labelLarge">{step}</Text>
                          </View>
                        </React.Fragment>
                      ))}
                      {!!note && (
                        <Text variant="bodySmall" style={{ color: muted }}>
                          {note}
                        </Text>
                      )}
                    </View>
                  )}
                </View>
              </TouchableRipple>
            );
          })}
        </View>
        <View style={[s.card, s.line, low]}>
          <LeadingIcon icon={LockKeyhole} />
          <View style={s.copy}>
            <Text variant="bodyLarge">Dữ liệu ở trên máy bạn</Text>
            <Text variant="bodySmall" style={{ color: muted }}>
              Chỉ gửi lên Drive khi bạn liên kết Google
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  content: { gap: 12, paddingTop: 4, paddingHorizontal: 16 },
  app: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderRadius: 16,
    padding: 16,
  },
  logo: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: { flex: 1, gap: 2 },
  // The title itself has the other 4dp.
  heading: { paddingTop: 4 },
  list: { borderRadius: 16, paddingVertical: 4, overflow: 'hidden' },
  guide: { gap: 10, paddingLeft: 16, paddingRight: 12, paddingVertical: 12 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  steps: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    paddingLeft: 56,
  },
  step: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  card: {
    borderRadius: 16,
    paddingLeft: 16,
    paddingRight: 12,
    paddingVertical: 14,
  },
});
