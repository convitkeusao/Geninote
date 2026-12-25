import { useEffect, useRef } from 'react';

const changed = new Set<object>();
export const hasUnsavedChanges = () => changed.size > 0;

export function useUnsavedChanges(...fields: unknown[]) {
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
