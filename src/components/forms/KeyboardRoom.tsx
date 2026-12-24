import React from 'react';
import {
  KeyboardAvoidingView,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useKeyboard } from '../../hooks/useKeyboard';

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
  const open = useKeyboard();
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
