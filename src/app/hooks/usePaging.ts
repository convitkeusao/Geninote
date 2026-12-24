import { useEffect, useRef, useState } from 'react';

/** Rows drawn at first, and added each time the end of a list comes near. */
const PAGE = 15;

/**
 * How much of the page's list is drawn and how far it is scrolled. Coming back from a page
 * opened from it, the list is as it was left; opened anew, it starts at the top.
 */
export function usePaging(
  /** What is on screen. */
  place: string,
  /** How many pages lie under it. */
  level: number,
  /** Another list on the same page starts over. */
  list: unknown,
) {
  // One for each page in the stack.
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
    // Pages that were closed are forgotten.
    for (const deeper of left.keys()) if (deeper > level) left.delete(deeper);
  }, [left, level, place]);
  const hasMore = useRef(false);
  hasMore.current = false;
  return {
    shown,
    /** Set while drawing, when the list goes on. */
    hasMore,
    more: () => setNow(old => ({ ...old, shown: old.shown + PAGE })),
    /** Where the page was left. */
    start: () => kept()?.y ?? 0,
    leave: (y: number) => void left.set(level, { place, y }),
    forget: () => left.clear(),
  };
}
