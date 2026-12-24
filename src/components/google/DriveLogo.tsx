import React from 'react';
import { Image } from 'react-native';

/**
 * Google Drive's own logo, the file from Google's branding page: another size is allowed, but no
 * other change. Next to the app's logo it is the smaller one.
 */
export function DriveLogo({ size }: { size: number }) {
  return (
    <Image
      source={require('../../assets/google-drive.png')}
      style={{ width: size, height: size }}
    />
  );
}
