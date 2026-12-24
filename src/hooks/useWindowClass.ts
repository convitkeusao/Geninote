import { useWindowDimensions } from 'react-native';

/** Bottom bar below 600 dp, a rail from there and a lasting drawer from 1200. */
export function useWindowClass() {
  const { width } = useWindowDimensions();
  return width < 600 ? 'compact' : width < 1200 ? 'medium' : 'expanded';
}
