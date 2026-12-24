import React from 'react';
import { StyleSheet, View } from 'react-native';

/** Says which part of a chart the words beside it are about. */
export const Dot = ({ color }: { color: string }) => (
  <View style={[s.dot, { backgroundColor: color }]} />
);

const s = StyleSheet.create({
  dot: { width: 10, height: 10, borderRadius: 5 },
});
