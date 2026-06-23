import { DeviceType, clamp } from './breakpoints';

/**
 * typography.ts
 * ----------------------------------------------------------------------------
 * Centralized type scale. Font sizes use a *moderate* scale (not 1:1 with
 * screen width) so headings on an iPhone 16 Pro Max or iPad don't balloon to
 * comic-book sizes, and so text on an iPhone SE / small Android doesn't
 * shrink past legibility.
 *
 * This still fully respects the OS-level accessibility text size — we never
 * disable `allowFontScaling`. This scale only adjusts for *device width*,
 * which is an orthogonal axis to the user's personal font-size preference.
 */
export interface TypeStyle {
  fontSize: number;
  lineHeight: number;
  fontWeight: '400' | '500' | '600' | '700' | '800';
}

export const TYPE_SCALE_BASE: Record<string, TypeStyle> = {
  display: { fontSize: 32, lineHeight: 40, fontWeight: '800' },
  h1: { fontSize: 26, lineHeight: 33, fontWeight: '700' },
  h2: { fontSize: 22, lineHeight: 29, fontWeight: '700' },
  h3: { fontSize: 18, lineHeight: 24, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 22, fontWeight: '400' },
  bodyStrong: { fontSize: 16, lineHeight: 22, fontWeight: '600' },
  bodySmall: { fontSize: 14, lineHeight: 20, fontWeight: '400' },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '400' },
  overline: { fontSize: 11, lineHeight: 14, fontWeight: '700' },
  button: { fontSize: 16, lineHeight: 20, fontWeight: '700' },
};

export type TypeToken = keyof typeof TYPE_SCALE_BASE;

const MODERATE_FACTOR = 0.32;
const TABLET_STEP_UP = 1.18;

/**
 * Resolves the full type scale for the current screen width.
 * `widthRatio` = currentWidth / guidelineBaseWidth.
 */
export function resolveTypography(
  widthRatio: number,
  deviceType: DeviceType,
): Record<TypeToken, TypeStyle> {
  const resolved = {} as Record<TypeToken, TypeStyle>;
  const tabletBoost = deviceType === 'tablet' ? TABLET_STEP_UP : 1;

  (Object.keys(TYPE_SCALE_BASE) as TypeToken[]).forEach((key) => {
    const base = TYPE_SCALE_BASE[key];
    const scaledWidth = base.fontSize * widthRatio;
    const moderated = base.fontSize + (scaledWidth - base.fontSize) * MODERATE_FACTOR;
    const fontSize = Math.round(
      clamp(moderated * tabletBoost, base.fontSize * 0.88, base.fontSize * 1.45),
    );
    // Preserve the original line-height/font-size ratio so multi-line text
    // doesn't feel cramped or overly airy after scaling.
    const ratio = base.lineHeight / base.fontSize;
    resolved[key] = {
      fontSize,
      lineHeight: Math.round(fontSize * ratio),
      fontWeight: base.fontWeight,
    };
  });

  return resolved;
}

/** Static export at the `standard` bucket — safe for use outside React. */
export const typography = TYPE_SCALE_BASE;
