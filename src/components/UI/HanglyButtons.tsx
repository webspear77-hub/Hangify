//
//  HanglyButtons.tsx
//  OrbitKeeps (Component Implementation of Hangly's HanglyButtons.cs)
//
//  The call-to-action buttons, in Hangly's own colour.
//

import React, { useState } from 'react';
import {
  HanglyButtonMetrics,
  getHanglyIndigoPalette,
  shadeColor,
  ColorRgb,
  rgbToHex,
} from '../../utils/hanglyButtons';
import { sound } from '../../utils/sound';

export interface HanglyButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  height?: number; // 44 standard, 48 hero
  isDark?: boolean;
  fullWidth?: boolean;
}

/**
 * Hangly's Primary Call-To-Action Button:
 * Solid Hangly indigo (#6D5AE5 in light mode, #8F7EFF in dark mode), white semibold type,
 * 12px corner radius, 44px height (48px for hero), no glow.
 * Brightens 6% under pointer (hover), darkens 8% when pressed.
 */
export const HanglyPrimaryButton: React.FC<HanglyButtonProps> = ({
  children,
  height = 44,
  isDark = true,
  fullWidth = true,
  className = '',
  style = {},
  onClick,
  disabled,
  ...rest
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const palette = getHanglyIndigoPalette(isDark);
  const bg = disabled
    ? 'rgba(144, 184, 0, 0.35)'
    : isPressed
    ? palette.pressedHex
    : isHovered
    ? palette.overHex
    : palette.restHex;

  const fontSize = height >= 48 ? HanglyButtonMetrics.HeroFontSize : HanglyButtonMetrics.StandardFontSize;

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    sound.playClick();
    onClick?.(e);
  };

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setIsPressed(false);
      }}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      style={{
        height: `${height}px`,
        borderRadius: `${HanglyButtonMetrics.CornerRadius}px`,
        fontSize: `${fontSize}px`,
        fontWeight: HanglyButtonMetrics.FontWeight,
        backgroundColor: bg,
        color: '#FFFFFF',
        border: `1px solid ${bg}`,
        width: fullWidth ? '100%' : 'auto',
        ...style,
      }}
      className={`inline-flex items-center justify-center font-semibold select-none transition-colors duration-100 active:scale-[0.99] disabled:cursor-not-allowed ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};

/**
 * Hangly's Secondary Choice Button:
 * "The second choice beside a primary one: the same size, the standard fill."
 */
export const HanglySecondaryButton: React.FC<HanglyButtonProps> = ({
  children,
  height = 44,
  isDark = true,
  fullWidth = true,
  className = '',
  style = {},
  onClick,
  disabled,
  ...rest
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const baseBg = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)';
  const hoverBg = isDark ? 'rgba(255, 255, 255, 0.13)' : 'rgba(0, 0, 0, 0.10)';
  const pressedBg = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)';

  const bg = disabled
    ? isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.03)'
    : isPressed
    ? pressedBg
    : isHovered
    ? hoverBg
    : baseBg;

  const fontSize = height >= 48 ? HanglyButtonMetrics.HeroFontSize : HanglyButtonMetrics.StandardFontSize;

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    sound.playClick();
    onClick?.(e);
  };

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setIsPressed(false);
      }}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      style={{
        height: `${height}px`,
        borderRadius: `${HanglyButtonMetrics.CornerRadius}px`,
        fontSize: `${fontSize}px`,
        fontWeight: HanglyButtonMetrics.FontWeight,
        backgroundColor: bg,
        color: isDark ? '#E5E0DA' : '#2D2824',
        border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid rgba(0, 0, 0, 0.12)',
        width: fullWidth ? '100%' : 'auto',
        ...style,
      }}
      className={`inline-flex items-center justify-center font-semibold select-none transition-colors duration-100 active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};
