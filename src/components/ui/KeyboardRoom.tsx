import React, { useEffect, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

/**
 * Keeps a form above the keyboard, which newer Android draws over the app.
 * On Android the React Native view leaves a gap once the keyboard is closed,
 * so it is only switched on while the keyboard is open.
 */
export function KeyboardRoom({
  above = 0,
  style,
  children,
}: {
  /** Space between the window's top and the parent of this view. */
  above?: number;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setOpen(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return (
    <KeyboardAvoidingView
      behavior="padding"
      enabled={open}
      keyboardVerticalOffset={above}
      style={style}
    >
      {children}
    </KeyboardAvoidingView>
  );
}
