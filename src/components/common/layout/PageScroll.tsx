import React, { createContext, useContext, useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, type ScrollViewProps } from 'react-native';

export const PageScrollContext = createContext<{
  paddingBottom: number;
  onScroll?: ScrollViewProps['onScroll'];
  place?: string;
  start?: () => number;
}>({ paddingBottom: 24 });

export function PageScroll({ children }: { children: React.ReactNode }) {
  const { paddingBottom, onScroll, place, start } =
    useContext(PageScrollContext);
  const scroll = useRef<ScrollView>(null);
  useEffect(() => {
    scroll.current?.scrollTo({ y: start?.() ?? 0, animated: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place]);
  return (
    <ScrollView
      ref={scroll}
      style={s.scroll}
      scrollEventThrottle={100}
      onScroll={onScroll}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[s.content, { paddingBottom }]}
    >
      {children}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { flex: 1 },
  content: { flexGrow: 1 },
});
