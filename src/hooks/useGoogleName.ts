import { useEffect, useRef } from 'react';
import type { Data } from '../utils';

export function useGoogleName(
  name: string | null,
  data: Data,
  save: (changed: Data) => unknown,
) {
  const linked = useRef<string | null>(null);
  useEffect(() => {
    const before = linked.current;
    linked.current = name;
    if (name && data.ready && data.profileName === undefined)
      save({ ...data, profileName: name.slice(0, 80) });
    else if (!name && before && data.profileName === before.slice(0, 80))
      save({ ...data, profileName: undefined });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, data]);
}
