import React from 'react';
import {
  KeyboardAvoidingView,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useKeyboard } from '../../../hooks/useKeyboard';

export function KeyboardSpacer({
  above = 0,
  style,
  children,
}: {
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
