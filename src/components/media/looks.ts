import {
  type AppIcon,
  Autorenew,
  Bank,
  Briefcase,
  Car,
  Coins,
  Ellipsis,
  Flight,
  Gamepad,
  Gift,
  GraduationCap,
  Heart,
  Home,
  House,
  Laptop,
  Layers,
  MedicalBag,
  ReceiptText,
  Savings,
  ShoppingBag,
  TrendingUp,
  Users,
  Utensils,
  Wallet,
} from '../icons/icons';
import type { Wallet as Saved } from '../../domain/domain';
import { tones } from '../../theme/colors';
import type { Mark } from './RoundIcon';

/** An icon, and its hue for charts, bars and the chosen tile. */
export type Look = { icon: AppIcon } & (typeof tones)[keyof typeof tones];
const look = (icon: AppIcon, tone: keyof typeof tones): Look => ({
  icon,
  ...tones[tone],
});

const categories: Record<string, Look> = {
  food: look(Utensils, 'coral'),
  shopping: look(ShoppingBag, 'pink'),
  transport: look(Car, 'blue'),
  utilities: look(ReceiptText, 'violet'),
  housing: look(Home, 'teal'),
  entertainment: look(Gamepad, 'yellow'),
  subscription: look(Autorenew, 'lavender'),
  health: look(MedicalBag, 'sky'),
  education: look(GraduationCap, 'sky'),
  relationships: look(Users, 'teal'),
  family: look(Heart, 'pink'),
  other_expense: look(Ellipsis, 'sand'),
  salary: look(Briefcase, 'green'),
  side_hustle: look(Layers, 'blue'),
  investment_income: look(TrendingUp, 'yellow'),
  allowance_gift: look(Gift, 'lavender'),
  other_income: look(Coins, 'sand'),
};
/** With "incoming" it is green, as all money that comes in. */
export const categoryLook = (category: string, incoming = false): Look => ({
  ...(categories[category] ?? look(ReceiptText, 'blue')),
  ...(incoming && tones.green),
});

export const goalTypes = [
  'Du lịch',
  'Công nghệ',
  'Nhà cửa',
  'Học tập',
  'Xe cộ',
  'Quà tặng',
];
/** What a wallet or goal is for decides its look, so only the type is stored. */
const types: Record<string, Look> = {
  'Tiền mặt': look(Coins, 'yellow'),
  'Ngân hàng': look(Bank, 'blue'),
  'Ví điện tử': look(Wallet, 'lavender'),
  'Tiết kiệm': look(Savings, 'green'),
  'Du lịch': look(Flight, 'blue'),
  'Công nghệ': look(Laptop, 'lavender'),
  'Nhà cửa': look(House, 'yellow'),
  'Học tập': look(GraduationCap, 'green'),
  'Xe cộ': look(Car, 'blue'),
  'Quà tặng': look(Gift, 'yellow'),
  // Goals made before they had an icon of their own.
  'Mục tiêu': look(Savings, 'green'),
};
export const walletLook = (type: string) => types[type] ?? types['Ngân hàng'];
/** In a list to choose from: a person by the first letter, else by its type. */
export const walletMark = ({ kind, name, type }: Saved): Mark =>
  kind === 'debt' || kind === 'lent' ? { letter: name } : walletLook(type);
