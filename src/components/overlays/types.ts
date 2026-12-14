import type { Option } from '../ui/Options';

// In-app replacements for the system alert, date picker and inline dropdowns.
// Screens call the functions below; OverlayHost, mounted once, draws the result.

export type Confirm = {
  title: string;
  message?: string;
  action: string;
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
  /** Adds "Bỏ hạn" to the dialog. */
  clear?: () => void;
};
export type TimePick = {
  /** "07:00", or empty for a new one. */
  value: string;
  set: (time: string) => void;
  remove?: () => void;
};
export type Request =
  | ({ kind: 'confirm' } & Confirm)
  | ({ kind: 'choose' } & Choose)
  | ({ kind: 'date' } & DatePick)
  | ({ kind: 'month' } & DatePick)
  | ({ kind: 'time' } & TimePick);
export type Tone = 'error' | 'success' | 'info';
export type Toast = { title: string; message?: string; tone: Tone };
