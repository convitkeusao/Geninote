import { useEffect, useRef, useState } from 'react';

const PAGE = 15;

export function usePaging(place: string, level: number, list: unknown) {
  const left = useRef(new Map<number, { place: string; y: number }>()).current;
  const rows = useRef(new Map<number, number>()).current;
  const kept = () =>
    left.get(level)?.place === place ? left.get(level) : undefined;
  const [now, setNow] = useState({ place, list, shown: PAGE });
  let { shown } = now;
  if (now.place !== place || now.list !== list) {
    if (now.place === place) left.delete(level);
    shown = (kept() && rows.get(level)) || PAGE;
    setNow({ place, list, shown });
  }
  useEffect(() => {
    rows.set(level, shown);
  }, [rows, level, shown]);
  useEffect(() => {
    for (const deeper of left.keys()) if (deeper > level) left.delete(deeper);
  }, [left, level, place]);
  const hasMore = useRef(false);
  hasMore.current = false;
  return {
    shown,
    hasMore,
    more: () => setNow(old => ({ ...old, shown: old.shown + PAGE })),
    start: () => kept()?.y ?? 0,
    leave: (y: number) => void left.set(level, { place, y }),
    forget: () => left.clear(),
  };
}
