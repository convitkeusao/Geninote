import React, { useEffect, useState } from 'react';
import { NativeModules, StyleSheet, View } from 'react-native';
import { Button } from 'react-native-paper';
import {
  EventDay,
  Check,
  Mic,
  PhotoCamera,
  Repeat,
  Wallet as WalletIcon,
} from '../../../components/icons/icons';
import {
  balance,
  Data,
  Entry,
  day,
  money,
  pretty,
} from '../../../domain/domain';
import { createEntryDraft } from '../../../domain/finance';
import { choose, notify, pick } from '../../../components/overlays/Overlays';
import { useUnsaved } from '../../../hooks/unsaved';
import { buttonIcon } from '../../../components/ui/buttonIcon';
import { Step } from '../../../components/ui/Step';
import { Pill } from '../../../components/ui/Pill';
import { Amount } from '../../../components/ui/Amount';
import { CategoryPicker } from '../../../components/ui/CategoryPicker';
import { PickRow, NoteRow, Extra } from '../../../components/ui/formRows';

const repeats = {
  none: 'Không lặp',
  daily: 'Hằng ngày',
  weekly: 'Hằng tuần',
  monthly: 'Hằng tháng',
  yearly: 'Hằng năm',
};

/**
 * 05 · Ghi giao dịch: the one form for a new entry, one being changed, and
 * the setup step 00f (with "skip").
 */
export function EntryForm({
  d,
  entry,
  camera,
  save,
  skip,
  back,
}: {
  d: Data;
  entry?: Entry;
  /** Open the camera straight away to photograph a receipt. */
  camera?: boolean;
  save: (entry: Entry) => void;
  skip?: () => void;
  back?: () => void;
}) {
  const today = day();
  const spendable = d.wallets.filter(w => !w.kind || w.kind === 'debt');
  const [start] = useState(() => entry ?? createEntryDraft(d, false)!.item);
  const [kind, setKind] = useState(start.kind);
  const [amount, setAmount] = useState(String(start.amount || ''));
  const [category, setCategory] = useState(start.category);
  const [wallet, setWallet] = useState(start.wallet);
  const [date, setDate] = useState(start.date);
  const [note, setNote] = useState(start.note);
  const [repeat, setRepeat] = useState<keyof typeof repeats>(
    start.repeat ?? 'none',
  );
  const [until, setUntil] = useState(start.repeatUntil);
  const [attachment, setAttachment] = useState(start.attachment);
  useUnsaved(
    kind,
    amount,
    category,
    wallet,
    date,
    note,
    repeat,
    until,
    attachment,
  );
  // Money moved into or out of an old goal has no category to choose.
  const moved = kind === 'deposit' || kind === 'withdraw';

  const listen = async () => {
    try {
      const text: string = await NativeModules.FinanceDevice.open(1);
      if (!text) return;
      const draft = createEntryDraft(d, false, text);
      if (!draft) {
        notify('Chưa nhận ra số tiền', 'Thử nói “ăn phở 45 nghìn tiền mặt”.');
        return;
      }
      const e = draft.item;
      setKind(e.kind === 'income' ? 'income' : 'expense');
      setAmount(String(e.amount || ''));
      setCategory(e.category);
      setNote(text);
    } catch {
      notify(
        'Máy chưa có dịch vụ nhận giọng nói',
        'Bạn vẫn có thể nhập số tiền ở trên.',
      );
    }
  };
  const attach = async (mode: number) => {
    try {
      const uri = await NativeModules.FinanceDevice.open(mode);
      if (uri) setAttachment(uri);
    } catch {
      notify('Không thể thêm ảnh', 'Chọn ảnh dưới 16 MB.');
    }
  };
  useEffect(() => {
    if (camera) void attach(6);
    // Only once, when the form opens from "Chụp hóa đơn".
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const submit = () => {
    const n = Number(amount);
    if (!n) {
      notify('Nhập số tiền', 'Số tiền phải lớn hơn 0.');
      return;
    }
    save({
      ...start,
      wallet,
      kind,
      amount: n,
      date,
      category,
      note: note.trim(),
      attachment,
      repeat: repeat === 'none' ? undefined : repeat,
      repeatUntil: repeat === 'none' ? undefined : until,
    });
  };

  return (
    <Step
      title={
        skip
          ? 'Giao dịch đầu tiên'
          : d.entries.some(e => e.id === start.id)
          ? 'Sửa giao dịch'
          : 'Ghi giao dịch'
      }
      step={1}
      save={submit}
      ready={Number(amount) > 0}
      skip={skip}
      back={back}
    >
      {!moved && (
        <Pill
          items={[
            ['expense', 'Khoản chi'],
            ['income', 'Khoản thu'],
          ]}
          value={kind}
          set={next => {
            if (next === kind) return;
            setKind(next);
            setCategory(next === 'expense' ? 'food' : 'salary');
          }}
        />
      )}
      <View style={s.voiceBlock}>
        <Amount label="Số tiền" value={amount} set={setAmount} />
        {!moved && (
          <Button
            mode="contained-tonal"
            icon={buttonIcon(Mic)}
            onPress={() => void listen()}
            children="Nói để ghi"
          />
        )}
      </View>
      {!moved && (
        <CategoryPicker kind={kind} value={category} set={setCategory} />
      )}
      <View style={s.rows}>
        <PickRow
          first
          icon={WalletIcon}
          value={d.wallets.find(w => w.id === wallet)?.name ?? 'Tiền mặt'}
          onPress={
            spendable.length > 1
              ? () =>
                  choose({
                    title: 'Chọn ví',
                    value: wallet,
                    items: spendable.map(w => ({
                      value: w.id,
                      title: w.name,
                      detail: money(balance(d, w)),
                    })),
                    set: setWallet,
                  })
              : undefined
          }
        />
        <PickRow
          icon={EventDay}
          value={
            date === today ? 'Hôm nay, ' + pretty(date.slice(5)) : pretty(date)
          }
          onPress={() => pick(date, setDate)}
        />
        <NoteRow value={note} set={setNote} />
      </View>
      <View style={s.extras}>
        <Extra
          icon={attachment ? Check : PhotoCamera}
          label={attachment ? 'Đã đính kèm' : 'Hóa đơn'}
          onPress={() =>
            choose({
              title: 'Ảnh hóa đơn',
              items: [
                { value: 'camera', title: 'Chụp bằng máy ảnh' },
                { value: 'file', title: 'Chọn ảnh có sẵn' },
                ...(attachment ? [{ value: 'remove', title: 'Bỏ ảnh' }] : []),
              ],
              set: from => {
                if (from === 'remove') setAttachment(undefined);
                else void attach(from === 'camera' ? 6 : 5);
              },
            })
          }
        />
        {/* A repeat follows its first entry; only that one sets the schedule. */}
        {!start.repeatSource && (
          <Extra
            icon={Repeat}
            label={repeat === 'none' ? 'Lặp lại' : repeats[repeat]}
            onPress={() =>
              choose({
                title: 'Lặp lại',
                value: repeat,
                items: Object.entries(repeats).map(([value, title]) => ({
                  value,
                  title,
                })),
                set: value => setRepeat(value as keyof typeof repeats),
              })
            }
          />
        )}
        {repeat !== 'none' && (
          <Extra
            icon={EventDay}
            label={until ? 'Đến ' + pretty(until) : 'Không giới hạn'}
            onPress={() =>
              pick(until || date, setUntil, true, () => setUntil(undefined))
            }
          />
        )}
      </View>
    </Step>
  );
}

const s = StyleSheet.create({
  voiceBlock: { alignItems: 'center', gap: 12 },
  rows: { gap: 2 },
  extras: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
