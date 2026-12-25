import { useWindowDimensions } from 'react-native';

export function useWindowClass() {
  const { width } = useWindowDimensions();
  return width < 600 ? 'compact' : width < 1200 ? 'medium' : 'expanded';
}
