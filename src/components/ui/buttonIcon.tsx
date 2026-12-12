import React from 'react';
import type { AppIcon } from '../icons/icons';

/** Icon of a Paper button, 20dp as in Figma. Paper would make it as small as the text. */
export const buttonIcon =
  (Glyph: AppIcon) =>
  ({ color }: { color: string }) =>
    <Glyph size={20} color={color} />;
