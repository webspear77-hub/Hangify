//
//  hanglyButtons.ts
//  OrbitKeeps (Transcription of Hangly's HanglyButtons.cs)
//
//  The call-to-action buttons, in Hangly's own colour.
//

/**
 * Hangly's indigo, not the system accent.
 * The same two colours as the macOS asset catalog's AccentColor — #6D5AE5, and #8F7EFF in dark mode —
 * so the one button a card most wants pressed looks like Hangly on both platforms rather than like
 * whichever accent Windows is set to. 44 points tall (48 for the hero CTA) with a 12-point corner,
 * and no glow: it brightens a little under the pointer and darkens a little when pressed, as on macOS.
 */

export interface ColorRgb {
  r: number;
  g: number;
  b: number;
  a?: number;
}

export const HanglyButtonColors = {
  LightHex: '#90B800',
  DarkHex: '#90B800',
  Light: { r: 144, g: 184, b: 0 },
  Dark: { r: 144, g: 184, b: 0 },
} as const;

export const HanglyButtonMetrics = {
  /** The corner every card button and field shares, on both platforms. */
  CornerRadius: 12, // 12px
  StandardHeight: 44, // 44px
  HeroHeight: 48, // 48px
  StandardFontSize: 15, // 15px
  HeroFontSize: 16, // 16px (when height >= 48)
  FontWeight: 600, // SemiBold
} as const;

/**
 * Brightens or darkens an RGB color by factor (e.g. 1.06 for hover, 0.92 for pressed).
 * Line-for-line port of Hangly's Shade(Windows.UI.Color, double factor).
 */
export function shadeColor(color: ColorRgb, factor: number): ColorRgb {
  return {
    r: Math.round(Math.min(255, Math.max(0, color.r * factor))),
    g: Math.round(Math.min(255, Math.max(0, color.g * factor))),
    b: Math.round(Math.min(255, Math.max(0, color.b * factor))),
    a: color.a ?? 1,
  };
}

export function rgbToHex(c: ColorRgb): string {
  const hex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${hex(c.r)}${hex(c.g)}${hex(c.b)}`;
}

export function rgbToCss(c: ColorRgb): string {
  return c.a !== undefined && c.a < 1
    ? `rgba(${c.r}, ${c.g}, ${c.b}, ${c.a})`
    : `rgb(${c.r}, ${c.g}, ${c.b})`;
}

/**
 * Computes exact state colors for Hangly indigo button (rest, pointer-over, pressed).
 */
export function getHanglyIndigoPalette(isDark = true) {
  const base = isDark ? HanglyButtonColors.Dark : HanglyButtonColors.Light;
  const rest = base;
  const over = shadeColor(base, 1.06); // +6% brightness under pointer
  const pressed = shadeColor(base, 0.92); // -8% brightness when pressed

  return {
    restHex: rgbToHex(rest),
    overHex: rgbToHex(over),
    pressedHex: rgbToHex(pressed),
    restRgb: rest,
    overRgb: over,
    pressedRgb: pressed,
  };
}

/**
 * Returns inline style / CSS rules for Hangly's Primary CTA button.
 */
export function getHanglyPrimaryStyle(isDark = true, height = 44): React.CSSProperties {
  const palette = getHanglyIndigoPalette(isDark);
  const fontSize = height >= 48 ? HanglyButtonMetrics.HeroFontSize : HanglyButtonMetrics.StandardFontSize;

  return {
    height: `${height}px`,
    borderRadius: `${HanglyButtonMetrics.CornerRadius}px`,
    fontSize: `${fontSize}px`,
    fontWeight: HanglyButtonMetrics.FontWeight,
    backgroundColor: palette.restHex,
    color: '#FFFFFF',
    border: `1px solid ${palette.restHex}`,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'background-color 100ms ease, border-color 100ms ease, transform 60ms ease',
    userSelect: 'none',
  };
}

/**
 * Returns inline style / CSS rules for Hangly's Secondary choice button:
 * "The second choice beside a primary one: the same size, the standard fill."
 */
export function getHanglySecondaryStyle(isDark = true, height = 44): React.CSSProperties {
  const fontSize = height >= 48 ? HanglyButtonMetrics.HeroFontSize : HanglyButtonMetrics.StandardFontSize;

  return {
    height: `${height}px`,
    borderRadius: `${HanglyButtonMetrics.CornerRadius}px`,
    fontSize: `${fontSize}px`,
    fontWeight: HanglyButtonMetrics.FontWeight,
    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
    color: isDark ? '#E5E0DA' : '#2D2824',
    border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid rgba(0, 0, 0, 0.12)',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'background-color 100ms ease, border-color 100ms ease, transform 60ms ease',
    userSelect: 'none',
  };
}
