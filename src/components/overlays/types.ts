import type { Option } from '../forms/Options';
import type { Mark } from '../media/RoundIcon';

// In-app replacements for the system alert, date picker and inline dropdowns.
// Screens call the functions below; OverlayHost, mounted once, draws the result.

export type Confirm = {
  title: string;
  look: Mark;
  message?: string;
  action: string;
  /** The button that changes nothing, where "Hủy" could be taken for the action. */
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
  /** Adds "Bỏ hạn" to the dialog. */
  clear?: () => void;
};
export type Request =
  | ({ kind: 'confirm' } & Confirm)
  | ({ kind: 'choose' } & Choose)
  | ({ kind: 'date' } & DatePick)
  | ({ kind: 'month' } & DatePick);
export type Tone = 'error' | 'success' | 'info';
export type Toast = { title: string; message?: string; tone: Tone };
