import React from 'react';
import { BackHandler, NativeModules } from 'react-native';
import { act, create, ReactTestRenderer } from 'react-test-renderer';
import { Tap } from '../src/components/buttons/Tap';
jest.mock(
  '../src/components/icons/icons',
  () => new Proxy({}, { get: () => () => null }),
);
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0 }),
}));
const action = jest.fn();
const state = jest.fn().mockResolvedValue({ wait: 0, left: 4 });
const recover = jest.fn();
const wipe = jest.fn();
NativeModules.FinanceLock = { action, state, recover, wipe };
const { usePin } =
  require('../src/features/security/hooks/usePin') as typeof import('../src/features/security/hooks/usePin');
let lock: ReturnType<typeof usePin>;
function Gate() {
  lock = usePin();
  return lock.screen;
}
test('PIN phải khớp hai lần, tắt khóa cần nhập đúng', async () => {
  action
    .mockResolvedValueOnce('open')
    .mockResolvedValueOnce('enabled')
    .mockResolvedValueOnce('wrong')
    .mockResolvedValueOnce('open');
  let tree!: ReactTestRenderer;
  await act(async () => {
    tree = create(<Gate />);
  });
  async function enter(code: string) {
    for (const digit of code) {
      await act(async () =>
        tree.root
          .findAllByType(Tap)
          .find(x => x.props.label === digit)!
          .props.onPress(),
      );
    }
  }
  expect(lock.screen).toBeNull();
  await act(async () => lock.toggle!());
  expect(lock.screen).not.toBeNull();
  await enter('1357');
  await enter('9876');
  expect(action).toHaveBeenCalledTimes(1);
  await enter('1357');
  await enter('1357');
  expect(action).toHaveBeenLastCalledWith('create', '1357');
  expect(lock.enabled).toBe(true);
  await act(async () => lock.toggle!());
  await enter('9999');
  expect(lock.screen).not.toBeNull();
  await enter('1357');
  expect(action).toHaveBeenLastCalledWith('disable', '1357');
  expect(lock.screen).toBeNull();
  expect(lock.enabled).toBe(false);
  await act(async () => tree.unmount());
});
test('nút lùi thoát khỏi trang đặt mã, nhưng không mở được khóa', async () => {
  let goBack!: () => boolean | null | undefined;
  const listen = jest
    .spyOn(BackHandler, 'addEventListener')
    .mockImplementation((_, on) => {
      goBack = on;
      return { remove: () => {} };
    });
  let tree!: ReactTestRenderer;
  for (const [status, open] of [
    ['open', true],
    ['locked', false],
  ] as const) {
    action.mockReset().mockResolvedValueOnce(status);
    await act(async () => {
      tree = create(<Gate />);
    });
    if (open) await act(async () => lock.toggle!());
    expect(lock.screen).not.toBeNull();
    await act(async () => {
      expect(goBack()).toBe(true);
    });
    expect(lock.screen === null).toBe(open);
    await act(async () => tree.unmount());
  }
  listen.mockRestore();
});
describe('quên mã PIN', () => {
  let tree!: ReactTestRenderer;
  const text = () => JSON.stringify(tree.toJSON());
  const press = async (match: (label?: string, body?: string) => boolean) => {
    const target = tree.root
      .findAllByType(Tap)
      .find(node =>
        match(node.props.label, JSON.stringify(node.props.children?.props)),
      );
    await act(async () => target!.props.onPress());
  };
  const forgot = () => press((_, body) => !!body?.includes('Quên mã PIN?'));
  beforeEach(async () => {
    action.mockReset().mockResolvedValueOnce('locked');
    state.mockReset().mockResolvedValue({ wait: 0, left: 5 });
    recover.mockReset();
    wipe.mockReset().mockResolvedValue(undefined);
    await act(async () => {
      tree = create(<Gate />);
    });
  });
  afterEach(async () => {
    await act(async () => tree.unmount());
  });
  test('xác minh khóa máy xong thì đặt mã mới', async () => {
    recover.mockResolvedValueOnce('open');
    await forgot();
    expect(text()).toContain('Đặt mã PIN');
  });
  test('hủy xác minh thì app vẫn khóa', async () => {
    recover.mockResolvedValueOnce('cancel');
    await forgot();
    expect(lock.screen).not.toBeNull();
    expect(text()).toContain('Nhập mã PIN');
  });
  test('máy không có khóa: phải chạm hai lần mới xóa dữ liệu', async () => {
    recover.mockResolvedValueOnce('none');
    await forgot();
    await press((_, body) => !!body?.includes('Xóa dữ liệu và làm lại'));
    expect(wipe).not.toHaveBeenCalled();
    await press((_, body) => !!body?.includes('Chạm lần nữa'));
    expect(wipe).toHaveBeenCalledTimes(1);
  });
  test('lỗi khi mở khóa thì xóa các số đã nhập, không tự gửi lại', async () => {
    action.mockRejectedValueOnce(new Error('x'));
    for (const key of ['1', '2', '3', '4', '5'])
      await press(label => label === key);
    expect(action).toHaveBeenCalledTimes(2);
    expect(text()).toContain('Đã nhập 1 trên 4 chữ số');
  });
  test('bấm nhanh hơn màn hình vẽ lại thì không mất số nào', async () => {
    action.mockResolvedValueOnce('open');
    const key = (label: string) =>
      tree.root.findAllByType(Tap).find(x => x.props.label === label)!.props
        .onPress;
    const taps = ['1', '3', '5', '7'].map(key);
    await act(async () => taps.forEach(tap => tap()));
    expect(action).toHaveBeenLastCalledWith('locked', '1357');
    expect(lock.screen).toBeNull();
  });
  test('đang bị chờ thì hiện đếm ngược và không gửi mã', async () => {
    action.mockResolvedValueOnce('wait');
    state.mockResolvedValue({ wait: 30000, left: 0 });
    for (const key of ['1', '2', '3', '4']) await press(label => label === key);
    expect(text()).toContain('Thử lại sau 0:30');
    // While waiting, the keypad is locked: no key can be pressed.
    const keys = tree.root
      .findAllByType(Tap)
      .filter(x => /^\d$/.test(x.props.label ?? ''));
    expect(keys.length).toBe(10);
    expect(keys.every(x => !x.props.onPress)).toBe(true);
    expect(action).toHaveBeenCalledTimes(2);
  });
});
