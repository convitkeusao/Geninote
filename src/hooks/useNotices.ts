import { useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { noticeService } from '../api/noticeService';
import { choose, confirm } from '../components/common/overlays/OverlayHost';
import { BellIcon } from '../components/common/icons/icons';
import type { Data } from '../utils';
import {
  DEFAULT_NOTICE_TIME,
  debtNotices,
  shownNoticeKeys,
} from '../utils/debtNotices';

const times = Array.from(
  { length: 17 },
  (_, i) => String(i + 6).padStart(2, '0') + ':00',
);

export function useNotices(
  data: Data,
  today: string,
  locked: boolean,
  save: (value: Data) => void,
  open: (id: string) => void,
) {
  const available = noticeService.available();
  const [allowed, setAllowed] = useState(true);
  const asked = useRef(false);
  const on = data.dueNotices !== false;
  const time = data.noticeTime ?? DEFAULT_NOTICE_TIME;
  // `today` recalculates the list when the day changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const list = useMemo(() => debtNotices(data), [data, today]);

  useEffect(() => {
    if (!available || !data.ready) return;
    noticeService.sync(list, shownNoticeKeys(data, today)).catch(() => {});
  }, [available, data, list, today]);

  const needed = available && !locked && list.length > 0;
  useEffect(() => {
    if (!needed || asked.current) return;
    asked.current = true;
    noticeService.ask().then(setAllowed, () => {});
  }, [needed]);

  useEffect(() => {
    if (!available) return;
    const check = () => {
      noticeService.allowed().then(setAllowed, () => {});
    };
    check();
    const sub = AppState.addEventListener('change', now => {
      if (now === 'active') check();
    });
    return () => sub.remove();
  }, [available]);

  const show = useRef(open);
  show.current = open;
  useEffect(() => {
    if (!available || locked || !data.ready) return;
    const check = () => {
      noticeService.opened().then(
        id => id && show.current(id),
        () => {},
      );
    };
    check();
    const sub = AppState.addEventListener('change', now => {
      if (now === 'active') check();
    });
    return () => sub.remove();
  }, [available, locked, data.ready]);

  const allow = async () => {
    asked.current = true;
    const granted = await noticeService.ask().catch(() => false);
    setAllowed(granted);
    if (!granted)
      confirm({
        title: 'Thông báo đang bị tắt',
        look: { icon: BellIcon },
        message: 'Bật thông báo cho GeniNote trong cài đặt của thiết bị.',
        action: 'Mở cài đặt',
        on: () => noticeService.openSettings(),
      });
  };
  if (!available) return undefined;
  return {
    on: on && allowed,
    blocked: on && !allowed,
    time,
    toggle: () => {
      if (on && !allowed) return void allow();
      save({ ...data, dueNotices: on ? false : undefined });
      if (!on) void allow();
    },
    chooseTime: () =>
      choose({
        title: 'Giờ nhắc',
        items: (times.includes(time) ? times : [time, ...times]).map(value => ({
          value,
          title: value,
        })),
        value: time,
        set: value => save({ ...data, noticeTime: value }),
      }),
  };
}
export type NoticeSettings = ReturnType<typeof useNotices>;
