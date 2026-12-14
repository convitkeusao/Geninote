import React, { useEffect, useRef, useState } from 'react';
import { Keyboard, StyleSheet, TextInput, View } from 'react-native';
import { day } from '../../domain/domain';
import { CategoryTile } from '../ui/CategoryTile';
import { KeyboardRoom } from '../ui/KeyboardRoom';
import { Layers } from '../icons/icons';
import { useAppTheme } from '../../theme';
import ConfirmSheet from './ConfirmSheet';
import Sheet from './Sheet';
import Dialog from './Dialog';
import { Options, type Option } from '../ui/Options';
import { T } from '../ui/T';
import { TextButton } from '../ui/TextButton';
import { categoryIcons } from '../ui/categoryIcons';
import type { Request, Toast, Confirm, Choose, Tone, TimePick } from './types';
import { Calendar } from './Calendar';
import { Months } from './Months';
import { ToastView } from './ToastView';

let request: (value?: Request) => void = () => {};
let toast: (value?: Toast) => void = () => {};
let open = false;

function show(value: Request) {
  Keyboard.dismiss();
  request(value);
}
export const confirm = (value: Confirm) => show({ kind: 'confirm', ...value });
export function choose<V extends string>(value: {
  title: string;
  items: Option<V>[];
  value?: V;
  set: (value: V) => void;
}) {
  show({ kind: 'choose', ...(value as unknown as Choose) });
}
export const pick = (
  value: string,
  set: (date: string) => void,
  future = false,
  clear?: () => void,
) => show({ kind: 'date', value: value || day(), set, future, clear });
/** With "future" it offers this month and later ones instead of past ones. */
export const pickMonth = (
  value: string,
  set: (date: string) => void,
  future = false,
  clear?: () => void,
) => show({ kind: 'month', value: value || day(), set, future, clear });
export const pickTime = (
  value: string,
  set: (time: string) => void,
  remove?: () => void,
) => show({ kind: 'time', value, set, remove });
export function notify(title: string, message?: string, tone: Tone = 'error') {
  // The message sits at the bottom, where the keyboard would cover it.
  Keyboard.dismiss();
  toast({ title, message, tone });
}
/** For the hardware back button: true when a sheet was open and is now closed. */
export function closeOverlay() {
  if (!open) return false;
  request(undefined);
  return true;
}

export default function OverlayHost({
  above = 0,
}: {
  /** Height to leave free at the bottom, so messages never cover main buttons. */
  above?: number;
}) {
  const [current, setCurrent] = useState<Request>();
  const [message, setMessage] = useState<Toast>();
  open = !!current;
  useEffect(() => {
    request = setCurrent;
    toast = setMessage;
    return () => {
      request = () => {};
      toast = () => {};
      open = false;
    };
  }, []);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(
      () => setMessage(undefined),
      message.message ? 8000 : 4000,
    );
    return () => clearTimeout(timer);
  }, [message]);
  const close = () => setCurrent(undefined);
  return (
    <>
      {current?.kind === 'confirm' && (
        <ConfirmSheet
          title={current.title}
          message={current.message}
          action={current.action}
          danger={current.danger}
          cancel={close}
          confirm={() => {
            close();
            current.on();
          }}
        />
      )}
      {current?.kind === 'choose' && (
        <Sheet title={current.title} closeLabel="Đóng lựa chọn" close={close}>
          {React.createElement(
            // Categories alone fit as tiles; as rows they overflow the screen.
            current.items.some(x => x.cat && !x.detail) ? Tiles : Options,
            {
              items: current.items,
              value: current.value,
              set: (value: string) => {
                close();
                current.set(value);
              },
            },
          )}
        </Sheet>
      )}
      {current?.kind === 'date' && <Calendar {...current} close={close} />}
      {current?.kind === 'month' && <Months {...current} close={close} />}
      {current?.kind === 'time' && <Times {...current} close={close} />}
      {message && (
        <ToastView
          key={message.title + message.message}
          {...message}
          above={above}
          close={() => setMessage(undefined)}
        />
      )}
    </>
  );
}

function Tiles({
  items,
  value,
  set,
}: {
  items: Option<string>[];
  value?: string;
  set: (value: string) => void;
}) {
  return (
    <View style={s.tiles}>
      {items.map(x => (
        <View key={x.value} style={s.tile}>
          <CategoryTile
            icon={(x.cat && categoryIcons[x.cat]) || Layers}
            label={x.title}
            selected={x.value === value}
            onPress={() => set(x.value)}
          />
        </View>
      ))}
    </View>
  );
}

/** Material's time input: hours and minutes are typed. */
function Times({
  value,
  set,
  remove,
  close,
}: TimePick & { close: () => void }) {
  const { colors } = useAppTheme();
  const [hour, setHour] = useState(value.slice(0, 2));
  const [minute, setMinute] = useState(value.slice(3));
  const [focus, setFocus] = useState<'hour' | 'minute'>();
  const minutes = useRef<TextInput>(null);
  const right = !!hour && Number(hour) < 24 && Number(minute) < 60;
  const done = (then: () => void) => () => {
    Keyboard.dismiss();
    close();
    then();
  };
  const box = (name: 'hour' | 'minute') => ({
    keyboardType: 'number-pad' as const,
    maxLength: 2,
    selectTextOnFocus: true,
    placeholder: '00',
    placeholderTextColor: colors.onSurfaceVariant,
    onFocus: () => setFocus(name),
    style: [
      s.time,
      {
        color: colors.onSurface,
        backgroundColor:
          focus === name
            ? colors.secondaryContainer
            : colors.surfaceContainerHighest,
      },
    ],
  });
  return (
    <KeyboardRoom style={[StyleSheet.absoluteFill, s.above]}>
      <View style={s.grow}>
        <Dialog
          title={value ? 'Sửa giờ nhắc' : 'Thêm giờ nhắc'}
          close={done(() => {})}
          actions={
            <>
              {remove && <TextButton title="Xóa" on={done(remove)} />}
              <View style={s.grow} />
              <TextButton title="Hủy" on={done(() => {})} />
              <TextButton
                title="Lưu"
                on={() =>
                  right
                    ? done(() =>
                        set(
                          hour.padStart(2, '0') + ':' + minute.padStart(2, '0'),
                        ),
                      )()
                    : notify(
                        'Giờ chưa đúng',
                        'Giờ từ 0 đến 23, phút từ 0 đến 59.',
                      )
                }
              />
            </>
          }
        >
          <View style={s.clock}>
            <View style={s.timePart}>
              <TextInput
                {...box('hour')}
                autoFocus
                value={hour}
                accessibilityLabel="Giờ"
                onChangeText={text => {
                  const next = text.replace(/\D/g, '');
                  setHour(next);
                  // 3 to 9 cannot be the start of a longer hour.
                  if (next.length === 2 || Number(next) > 2)
                    minutes.current?.focus();
                }}
              />
              <T
                size={13}
                color={
                  Number(hour) < 24 ? colors.onSurfaceVariant : colors.error
                }
              >
                Giờ (0–23)
              </T>
            </View>
            <View style={s.colon}>
              <T size={36}>:</T>
            </View>
            <View style={s.timePart}>
              <TextInput
                {...box('minute')}
                ref={minutes}
                value={minute}
                accessibilityLabel="Phút"
                onChangeText={text => setMinute(text.replace(/\D/g, ''))}
              />
              <T
                size={13}
                color={
                  Number(minute) < 60 ? colors.onSurfaceVariant : colors.error
                }
              >
                Phút (0–59)
              </T>
            </View>
          </View>
        </Dialog>
      </View>
    </KeyboardRoom>
  );
}

const s = StyleSheet.create({
  above: { zIndex: 10 },
  clock: { flexDirection: 'row', justifyContent: 'center', gap: 12 },
  timePart: { gap: 8 },
  colon: { height: 72, justifyContent: 'center' },
  time: {
    width: 96,
    height: 72,
    borderRadius: 8,
    padding: 0,
    textAlign: 'center',
    fontFamily: 'Roboto',
    fontSize: 45,
  },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 8 },
  tile: { width: '25%', alignItems: 'center' },
  grow: { flex: 1 },
});
