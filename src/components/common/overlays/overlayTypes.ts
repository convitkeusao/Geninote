import type { Option } from '../forms/OptionList';
import type { Mark } from '../media/RoundIcon';

export type Confirm = {
  title: string;
  look: Mark;
  message?: string;
  action: string;
  stay?: string;
  danger?: boolean;
  on: () => void;
};
export type Choose = {
  title: string;
  items: Option<string>[];
  value?: string;
  set: (value: string) => void;
};
export type DatePick = {
  value: string;
  set: (date: string) => void;
  future?: boolean;
  clear?: () => void;
};
export type Request =
  | ({ kind: 'confirm' } & Confirm)
  | ({ kind: 'choose' } & Choose)
  | ({ kind: 'date' } & DatePick)
  | ({ kind: 'month' } & DatePick);
export type Tone = 'error' | 'success' | 'info';
export type Toast = { title: string; message?: string; tone: Tone };
