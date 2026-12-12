import { useEffect, useRef } from 'react';

const changed = new Set<object>();
/** True while an open form holds something that is not saved yet. */
export const hasUnsaved = () => changed.size > 0;

/** For forms: pass every field; leaving asks first once one of them differs. */
export function useUnsaved(...fields: unknown[]) {
  const now = JSON.stringify(fields);
  const first = useRef(now).current;
  const form = useRef({}).current;
  useEffect(() => {
    if (now !== first) changed.add(form);
    return () => {
      changed.delete(form);
    };
  }, [now, first, form]);
}
