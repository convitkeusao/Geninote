import React, { useEffect, useState } from 'react';
import { Keyboard } from 'react-native';
import { day } from '../../domain/domain';
import ConfirmSheet from './ConfirmDialog';
import Sheet from './Sheet';
import { Trash } from '../icons/icons';
import { Options, type Option } from '../forms/Options';
import type { Request, Toast, Confirm, Choose, Tone } from './types';
import { Calendar } from './Calendar';
import { Months } from './Months';
import { ToastView } from './ToastView';

let request: (value?: Request) => void = () => {};
let toast: (value?: Toast) => void = () => {};
let open = false;

function show(value: Request) {
  Keyboard.dismiss();
  toast();
  request(value);
}
export const confirm = (value: Confirm) => show({ kind: 'confirm', ...value });
export const confirmDelete = (
  title: string,
  on: () => void,
  message = 'Không thể hoàn tác.',
) =>
  confirm({
    title,
    look: { icon: Trash },
    message,
    action: 'Xóa',
    danger: true,
    on,
  });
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
export function notify(title: string, message?: string, tone: Tone = 'error') {
  // The message sits at the bottom, where the keyboard would cover it.
  Keyboard.dismiss();
  toast({ title, message, tone });
}
/** Says that something worked. */
export const notifyDone = (title: string) =>
  notify(title, undefined, 'success');
/** For the hardware back button: true when a sheet was open and is now closed. */
export function closeOverlay() {
  if (!open) return false;
  request(undefined);
  return true;
}

export default function OverlayHost({
  page,
  above = 0,
}: {
  /** What fills the screen: a problem on one page is not shown on the next. */
  page?: string;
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
  useEffect(
    () => setMessage(now => (now?.tone === 'error' ? undefined : now)),
    [page],
  );
  const close = () => setCurrent(undefined);
  return (
    <>
      {current?.kind === 'confirm' && (
        <ConfirmSheet
          title={current.title}
          look={current.look}
          message={current.message}
          action={current.action}
          stay={current.stay}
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
          <Options
            items={current.items}
            value={current.value}
            set={value => {
              close();
              current.set(value);
            }}
          />
        </Sheet>
      )}
      {current?.kind === 'date' && <Calendar {...current} close={close} />}
      {current?.kind === 'month' && <Months {...current} close={close} />}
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
