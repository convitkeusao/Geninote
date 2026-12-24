import { useEffect, useRef } from 'react';
import { Linking } from 'react-native';

/** The home-screen widget's + opens the app with an address; "write" then opens the form. */
export function useWidgetLink(ready: boolean, write: () => void) {
  const latest = useRef(write);
  latest.current = write;
  const opened = useRef(false);
  useEffect(() => {
    if (!ready) return;
    const open = ({ url }: { url: string | null }) => {
      if (url === 'chitieu://ghi-chi') latest.current();
    };
    if (!opened.current)
      Linking.getInitialURL()
        .then(url => open({ url }))
        .catch(() => {});
    opened.current = true;
    const sub = Linking.addEventListener('url', open);
    return () => sub.remove();
  }, [ready]);
}
