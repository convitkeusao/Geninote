import type { ViewStyle } from 'react-native';

export const componentSize = {
  button: 40,
  strongButton: 68,
  row: 56,
  tallRow: 72,
  tabBar: 80,
  rail: 80,
  drawer: 300,
  fab: 64,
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
