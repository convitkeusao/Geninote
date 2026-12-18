/**
 * Figma "04 · Cá nhân": the profile card and the money links. The app's own links
 * are in Settings.tsx, behind the gear in the title.
 * Also 23 and 23b · Sửa hồ sơ.
 */
import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Button, IconButton, Text, TouchableRipple } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ChartColumn,
  CloudDone,
  CloudOff,
  Handshake,
  PenLine,
  PhotoCamera,
  Savings,
  Settings,
  UserRound,
  Wallet,
} from '../../../components/icons/icons';
import { FormScroll } from '../../../components/ui/FormScroll';
import { KeyboardRoom } from '../../../components/ui/KeyboardRoom';
import { LeadingIcon } from '../../../components/ui/LeadingIcon';
import { LetterAvatar } from '../../../components/ui/LetterAvatar';
import { LinkGroup } from '../../../components/ui/LinkGroup';
import { PageHeader } from '../../../components/ui/PageHeader';
import { GroupTitle } from '../../../components/ui/GroupTitle';
import { PageFooter } from '../../../components/ui/PageFooter';
import { TextBox } from '../../../components/ui/TextBox';
import { GoogleButton } from '../../../components/ui/GoogleButton';
import { Shape } from '../../../components/ui/shapes';
import { useAppTheme } from '../../../theme';
import { useUnsaved } from '../../../hooks/unsaved';

const initial = (name: string) =>
  name.trim().split(/\s+/).pop()!.charAt(0).toUpperCase();

type Page =
  | 'Sửa hồ sơ'
  | 'Ví của tôi'
  | 'Sổ nợ'
  | 'Mục tiêu'
  | 'Báo cáo'
  | 'Cài đặt';

export default function Profile(p: {
  name?: string;
  cover?: string;
  /** Days with at least one entry. */
  days: number;
  wallets: string;
  /** These two are left out while there is nothing to tell. */
  debts?: string;
  goals?: string;
  go: (page: Page) => void;
}) {
  const { colors } = useAppTheme();
  const name = p.name?.trim();
  return (
    <>
      <PageHeader
        title="Cá nhân"
        actions={[
          { icon: Settings, label: 'Cài đặt', onPress: () => p.go('Cài đặt') },
        ]}
      />
      <View style={s.edge}>
        <View
          style={[s.profile, { backgroundColor: colors.surfaceContainerLow }]}
        >
          <View
            style={[s.avatar, { backgroundColor: colors.primaryContainer }]}
          >
            {p.cover ? (
              <Image source={{ uri: p.cover }} style={s.avatar} />
            ) : name ? (
              <Text
                variant="titleLarge"
                style={{ color: colors.onPrimaryContainer }}
              >
                {initial(name)}
              </Text>
            ) : (
              <UserRound size={28} color={colors.onPrimaryContainer} />
            )}
          </View>
          <View style={s.name}>
            <Text variant="titleMedium" numberOfLines={1}>
              {name || 'Tài khoản của tôi'}
            </Text>
            <Text
              variant="bodySmall"
              style={{ color: colors.onSurfaceVariant }}
            >
              {p.days
                ? 'Đã ghi chép ' + p.days + ' ngày'
                : 'Chưa có ghi chép nào'}
            </Text>
          </View>
          <IconButton
            icon={PenLine}
            iconColor={colors.onSurfaceVariant}
            accessibilityLabel="Sửa hồ sơ"
            onPress={() => p.go('Sửa hồ sơ')}
            style={s.edit}
          />
        </View>
      </View>
      <LinkGroup
        title="Tài chính"
        rows={[
          {
            icon: Wallet,
            title: 'Ví của tôi',
            detail: p.wallets,
            onPress: () => p.go('Ví của tôi'),
          },
          {
            icon: Handshake,
            title: 'Sổ nợ',
            detail: p.debts,
            onPress: () => p.go('Sổ nợ'),
          },
          {
            icon: Savings,
            title: 'Mục tiêu tiết kiệm',
            detail: p.goals,
            onPress: () => p.go('Mục tiêu'),
          },
          {
            icon: ChartColumn,
            title: 'Báo cáo',
            onPress: () => p.go('Báo cáo'),
          },
        ]}
      />
    </>
  );
}

/** 23 · Sửa hồ sơ, and 23b once a Google account is linked. */
export function EditProfile(p: {
  name?: string;
  cover?: string;
  changeCover: () => void;
  /** Undefined when this phone cannot reach Google. */
  google?: {
    account: string | null;
    /** "sao lưu 22/12" */
    detail: string;
    /** Google wants the user to sign in again. */
    expired: boolean;
    busy: boolean;
    connect: () => void;
    disconnect: () => void;
  };
  back: () => void;
  save: (name: string) => void;
}) {
  const { colors } = useAppTheme();
  const { top } = useSafeAreaInsets();
  const [name, setName] = useState(p.name ?? '');
  // Linking a Google account can bring a name while this page is open.
  useEffect(() => setName(typed => typed || (p.name ?? '')), [p.name]);
  useUnsaved(name !== (p.name ?? ''));
  const { google } = p;
  const muted = colors.onSurfaceVariant;
  return (
    <KeyboardRoom above={top} style={s.grow}>
      <PageHeader title="Sửa hồ sơ" back={p.back} />
      <FormScroll contentStyle={s.form}>
        <TouchableRipple
          borderless
          onPress={p.changeCover}
          accessibilityRole="button"
          accessibilityLabel="Đổi ảnh đại diện"
          style={s.photo}
        >
          <View style={s.photoBody}>
            <View style={s.photoShape}>
              <Shape
                name="Cookie"
                size={120}
                color={colors.secondaryContainer}
                image={p.cover}
              />
            </View>
            {p.cover ? null : name.trim() ? (
              <Text
                variant="displaySmall"
                style={{ color: colors.onSecondaryContainer }}
              >
                {initial(name)}
              </Text>
            ) : (
              <UserRound size={48} color={colors.onSecondaryContainer} />
            )}
            <View
              style={[
                s.camera,
                {
                  backgroundColor: colors.primaryContainer,
                  borderColor: colors.surface,
                },
              ]}
            >
              <PhotoCamera size={20} color={colors.onPrimaryContainer} />
            </View>
          </View>
        </TouchableRipple>
        <TextBox
          label="Tên hiển thị"
          value={name}
          set={setName}
          hint="Tên của bạn"
        />
        {google && (
          <>
            <GroupTitle title="Tài khoản" />
            <View
              style={[
                s.account,
                { backgroundColor: colors.surfaceContainerLow },
              ]}
            >
              <View style={s.accountRow}>
                {google.account ? (
                  <LetterAvatar name={google.account} />
                ) : (
                  <LeadingIcon icon={CloudOff} />
                )}
                <View style={s.name}>
                  <Text variant="bodyLarge" numberOfLines={1}>
                    {google.account ?? 'Chưa liên kết Google'}
                  </Text>
                  <View style={s.status}>
                    {!!google.account && !google.expired && (
                      <CloudDone size={16} color={colors.primary} />
                    )}
                    <Text
                      variant="bodySmall"
                      style={[s.grow, { color: muted }]}
                    >
                      {google.expired
                        ? 'Cần đăng nhập lại'
                        : google.account
                        ? 'Đã liên kết · ' + google.detail
                        : 'Dữ liệu chỉ lưu trên máy này'}
                    </Text>
                  </View>
                </View>
              </View>
              {google.account && !google.expired ? (
                <Button
                  mode="outlined"
                  textColor={colors.error}
                  disabled={google.busy}
                  onPress={google.disconnect}
                  style={{ borderColor: colors.outlineVariant }}
                  children="Hủy liên kết"
                />
              ) : (
                <GoogleButton
                  height={48}
                  busy={google.busy}
                  onPress={google.connect}
                />
              )}
            </View>
          </>
        )}
      </FormScroll>
      <PageFooter title="Lưu hồ sơ" onPress={() => p.save(name.trim())} />
    </KeyboardRoom>
  );
}

const s = StyleSheet.create({
  grow: { flex: 1 },
  form: { gap: 20, paddingTop: 8, paddingHorizontal: 16, paddingBottom: 20 },
  // 4dp around the 120dp picture, so the camera is not cut off.
  photo: { alignSelf: 'center', margin: -4 },
  photoShape: { position: 'absolute', top: 4, left: 4 },
  photoBody: {
    width: 128,
    height: 128,
    alignItems: 'center',
    justifyContent: 'center',
  },
  camera: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  account: { gap: 16, borderRadius: 16, padding: 16 },
  accountRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  edge: { paddingHorizontal: 16 },
  profile: {
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingLeft: 16,
    paddingRight: 8,
    paddingVertical: 16,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  name: { flex: 1, gap: 2 },
  edit: { width: 48, height: 48, margin: 0 },
});
