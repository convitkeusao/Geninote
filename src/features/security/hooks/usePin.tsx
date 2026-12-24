import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, BackHandler, NativeModules } from 'react-native';
import { PinScreen, type PinMode } from '../screens/Pin';

const service = NativeModules.FinanceLock;
/** The app lock: its state, and the screen that covers the app while it is needed. */
export function usePin() {
  const [mode, set] = useState<PinMode>(service ? 'status' : 'open');
  const [digits, show] = useState('');
  const [error, warn] = useState('');
  const [wait, setWait] = useState(0);
  const [erase, confirmErase] = useState(false);
  const first = useRef('');
  const busy = useRef(false);
  // Quick taps arrive before the next render, so they read these, not the state.
  const typed = useRef('');
  const step = useRef(mode);
  const type = useCallback((next: string) => {
    typed.current = next;
    show(next);
  }, []);
  const change = useCallback(
    (next: PinMode) => {
      type('');
      warn('');
      confirmErase(false);
      step.current = next;
      set(next);
      if (next !== 'confirm') first.current = '';
    },
    [type],
  );
  const run = useCallback(
    async (command: string, pin = '') => {
      if (busy.current) return;
      busy.current = true;
      try {
        const result = await service.action(command, pin);
        type('');
        // Android owns the count and the wait; this only shows them.
        const state =
          result === 'open' || result === 'enabled'
            ? undefined
            : await service.state?.();
        setWait(Math.ceil((state?.wait ?? 0) / 1000));
        if (result === 'wrong')
          warn(
            state
              ? `Mã PIN chưa đúng. Còn ${state.left} lần thử`
              : 'Mã PIN chưa đúng',
          );
        else if (result === 'wait') {
          if (!state) warn('Thử sai nhiều lần. Vui lòng chờ rồi thử lại.');
        } else
          change(
            result === 'enabled' && AppState.currentState === 'background'
              ? 'locked'
              : result,
          );
      } catch {
        type('');
        warn('Không thể truy cập khóa. Vui lòng thử lại.');
      } finally {
        busy.current = false;
      }
    },
    [change, type],
  );
  useEffect(() => {
    if (service) run('status');
  }, [run]);
  const waiting = wait > 0;
  useEffect(() => {
    if (!waiting) return;
    const end = Date.now() + wait * 1000;
    const timer = setInterval(
      () => setWait(Math.max(0, Math.ceil((end - Date.now()) / 1000))),
      500,
    );
    return () => clearInterval(timer);
    // Restarts only when a new wait begins, not on every tick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waiting]);
  async function forgot() {
    if (busy.current) return;
    busy.current = true;
    warn('');
    try {
      const result = await service.recover();
      if (result === 'open') {
        setWait(0);
        change('setup');
      } else if (result === 'none') change('reset');
    } catch {
      warn('Không thể mở xác minh của điện thoại. Vui lòng thử lại.');
    } finally {
      busy.current = false;
    }
  }
  async function eraseAll() {
    if (!erase) return confirmErase(true);
    try {
      await service.wipe();
    } catch {
      confirmErase(false);
      warn('Không thể xóa dữ liệu. Vui lòng thử lại.');
    }
  }
  const leave = useRef(() => {});
  const visible = mode !== 'enabled' && mode !== 'open';
  useEffect(() => {
    const sub = AppState.addEventListener('change', state => {
      if (state === 'background' && !busy.current) {
        if (mode === 'enabled' || mode === 'disable' || mode === 'reset')
          change('locked');
        else if (mode === 'confirm') change('setup');
        else type('');
      }
    });
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      // The same as "Hủy"; a locked app stays locked.
      if (mode === 'setup' || mode === 'confirm' || mode === 'disable')
        leave.current();
      return visible;
    });
    return () => {
      sub.remove();
      back.remove();
    };
  }, [mode, visible, change, type]);
  const asking = mode === 'locked' || mode === 'disable';
  const blocked = asking && waiting;
  function input(key: string) {
    if (busy.current || blocked) return;
    warn('');
    if (key === 'del') return type(typed.current.slice(0, -1));
    const pin = (typed.current + key).slice(0, 4);
    type(pin);
    // The fourth digit sends the PIN; there is no key for it.
    if (pin.length < 4) return;
    if (step.current === 'setup') {
      first.current = pin;
      change('confirm');
      return;
    }
    if (step.current === 'confirm' && pin !== first.current) {
      change('setup');
      warn('Hai mã khác nhau. Hãy đặt lại mã PIN.');
      return;
    }
    run(step.current === 'confirm' ? 'create' : step.current, pin);
  }
  const cancel = () => {
    if (!busy.current)
      change(
        mode === 'reset' ? 'locked' : mode === 'disable' ? 'enabled' : 'open',
      );
  };
  leave.current = cancel;
  const screen = visible ? (
    <PinScreen
      mode={mode}
      digits={digits}
      error={error}
      wait={wait}
      blocked={blocked}
      erase={erase}
      canRecover={asking && !!service?.recover}
      input={input}
      cancel={cancel}
      retry={() => void run('status')}
      forgot={() => void forgot()}
      eraseAll={() => void eraseAll()}
    />
  ) : null;
  return {
    screen,
    /** Not known yet whether there is a PIN; an error is for the screen to show. */
    checking: mode === 'status' && !error,
    enabled: mode === 'enabled',
    toggle: service
      ? () => change(mode === 'enabled' ? 'disable' : 'setup')
      : undefined,
  };
}
