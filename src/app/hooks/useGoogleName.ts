import { useEffect, useRef } from 'react';
import type { Data } from '../../domain/domain';

/** The user's name comes from the linked Google account, unless one was typed. */
export function useGoogleName(
  name: string | null,
  data: Data,
  save: (changed: Data) => unknown,
) {
  const linked = useRef<string | null>(null);
  useEffect(() => {
    const before = linked.current;
    linked.current = name;
    // Undefined, not empty: a name the user cleared stays cleared.
    if (name && data.ready && data.profileName === undefined)
      save({ ...data, profileName: name.slice(0, 80) });
    // A name that came with the account leaves with it; a typed one stays.
    else if (!name && before && data.profileName === before.slice(0, 80))
      save({ ...data, profileName: undefined });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, data]);
}
