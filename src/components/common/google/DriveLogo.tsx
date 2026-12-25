import React from 'react';
import { Image } from 'react-native';

export function DriveLogo({ size }: { size: number }) {
  return (
    <Image
      source={require('../../../assets/google-drive.png')}
      style={{ width: size, height: size }}
    />
  );
}
