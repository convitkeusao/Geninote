import React, { createContext, useContext, useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, type ScrollViewProps } from 'react-native';
import { componentSize } from '../../theme';

/** What the screen around a page decides about its scrolling. */
export const PageScrollContext = createContext<{
  paddingBottom: number;
  onScroll?: ScrollViewProps['onScroll'];
  /** A change of it means another page. */
  place?: string;
  /** How far down a page opens; the top when left out. */
  start?: () => number;
}>({ paddingBottom: 24 });

/** Everything below a Header. The header itself stays outside, so it never scrolls away. */
export function PageScroll({
  fab = false,
  children,
}: {
  /** A + button lies over the end of it. */
  fab?: boolean;
  children: React.ReactNode;
}) {
  const { paddingBottom, onScroll, place, start } =
    useContext(PageScrollContext);
  const scroll = useRef<ScrollView>(null);
  useEffect(() => {
    scroll.current?.scrollTo({ y: start?.() ?? 0, animated: false });
    // Only as a page opens, not while it is scrolled.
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
      contentContainerStyle={[
        s.content,
        { paddingBottom: paddingBottom + (fab ? componentSize.fab + 8 : 0) },
      ]}
    >
      {children}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { flex: 1 },
  content: { flexGrow: 1 },
});
