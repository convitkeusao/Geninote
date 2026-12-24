import { useEffect, useState } from 'react';
import { Keyboard } from 'react-native';

/** Whether the keyboard is open. */
export function useKeyboard() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const subs = [
      Keyboard.addListener('keyboardDidShow', () => setOpen(true)),
      Keyboard.addListener('keyboardDidHide', () => setOpen(false)),
    ];
    return () => subs.forEach(sub => sub.remove());
  }, []);
  return open;
}
