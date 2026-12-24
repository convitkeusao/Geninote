import { useWindowDimensions } from 'react-native';

/** Material 3 window size classes, by width in dp. */
export function useWindowClass() {
  const { width } = useWindowDimensions();
  return width < 600 ? 'compact' : width < 840 ? 'medium' : 'expanded';
}
