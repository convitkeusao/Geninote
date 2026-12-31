import type { ViewStyle } from 'react-native';

/** Khe giữa hai khối cạnh nhau; mỗi khối tự chừa một nửa ở trên và dưới. */
export const blockGap = 12;
export const componentSize = {
  button: 40,
  strongButton: 68,
  row: 56,
  tallRow: 72,
  tabBar: 80,
  rail: 80,
  drawer: 300,
  fab: 56,
};
export const row: ViewStyle = {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 12,
};
export const spread: ViewStyle = { ...row, justifyContent: 'space-between' };
export const center: ViewStyle = {
  alignItems: 'center',
  justifyContent: 'center',
};
