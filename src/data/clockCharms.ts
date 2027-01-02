/**
 * Which charms are clocks, and where their dial sits on the artwork.
 *
 * A clock pendant ships with its printed hands removed (scripts/cut_watch.py), and the app draws the
 * hands live from the system clock, so the dial always shows the real time. The numbers here come
 * from the same measurement pass that cut the artwork: hang-shots/watch/anchors.json.
 *
 * All coordinates are in the artwork's own pixel box (the SVG viewBox), so a hand layer placed over
 * the charm image lines up at any charm size: cx/cy are the dial centre, r the dial radius, and the
 * hand lengths and widths are fractions of that radius.
 */
export interface ClockHand {
  /** How far the tip reaches, as a fraction of the dial radius. */
  len: number;
  /** Short stub on the far side of the hub, same units. */
  tail: number;
  /** Thickness across, same units. */
  width: number;
  color: string;
}

export interface ClockFace {
  vbWidth: number;
  vbHeight: number;
  cx: number;
  cy: number;
  r: number;
  hour: ClockHand;
  minute: ClockHand;
  /** Omitted on dials with no sweep hand. */
  second?: ClockHand;
  hub: { r: number; color: string };
}

/**
 * Every hand is solid black, on both dials.
 *
 * These pendants are photographed on a pale dial, and the charm is only about 118px tall on the
 * desktop - the dial radius is about 60px there. A hand thinner than about 0.02 of that radius is
 * under one device pixel wide, and anti-aliasing turns a thin black line on white into a pale grey
 * smear; a thin red line reads almost white. So the widths below are set from the size the hand is
 * actually drawn at: hour ~3.6px, minute ~2.9px, second ~1.8px.
 */
const INK = '#000000';

const CLOCK_FACES: Record<string, ClockFace> = {
  'watch-gold': {
    vbWidth: 915,
    vbHeight: 900,
    cx: 0.4996 * 915,
    cy: 0.4878 * 900,
    r: 0.5077 * 900,
    // Measured on the artwork: the numerals sit at 0.55-0.70 of this radius, the minute track at
    // 0.72-0.84. Hands reach into their own band instead of stopping on top of the numerals.
    hour: { len: 0.44, tail: 0.1, width: 0.06, color: INK },
    minute: { len: 0.7, tail: 0.12, width: 0.048, color: INK },
    second: { len: 0.82, tail: 0.26, width: 0.03, color: INK },
    hub: { r: 0.05, color: INK },
  },
  'watch-purple': {
    vbWidth: 910,
    vbHeight: 900,
    cx: 0.4996 * 910,
    cy: 0.4923 * 900,
    r: 0.5056 * 900,
    hour: { len: 0.42, tail: 0.1, width: 0.065, color: INK },
    minute: { len: 0.68, tail: 0.12, width: 0.05, color: INK },
    second: { len: 0.78, tail: 0.24, width: 0.032, color: INK },
    hub: { r: 0.055, color: INK },
  },
};

/** The artwork each dial is printed on, as it appears in the charm entry. */
const CLOCK_FILES: Record<string, string> = {
  'watch-gold': '/charms/Watch Gold Clock.svg',
  'watch-purple': '/charms/Watch Purple Clock.svg',
};

/** Trim an asset path to the bare file name, lower-cased, without punctuation. */
function keyOf(src: string): string {
  const base = src.split('/').pop() || src;
  return base.replace(/\.svg$/i, '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

const BY_FILE = new Map<string, { id: string; face: ClockFace }>();
for (const [id, face] of Object.entries(CLOCK_FACES)) {
  BY_FILE.set(keyOf(id), { id, face });
  BY_FILE.set(keyOf(CLOCK_FILES[id] ?? ''), { id, face });
  // The catalogue name is the file name without its "Watch" category word ("Gold Clock").
  BY_FILE.set(keyOf((CLOCK_FILES[id] ?? '').split('/').pop()!.replace(/^Watch\s+/i, '')), { id, face });
}

export function getClockFace(id: string): ClockFace | null {
  return CLOCK_FACES[id] ?? null;
}

/**
 * Find the dial for a charm from whatever the physics layer has on hand: its catalogue id or its
 * name, or the artwork path it renders. Both ids and artwork file names are registered, so a charm
 * found by either route still gets its hands.
 */
export function clockFaceFor(idOrSrc: string | undefined): ClockFace | null {
  if (!idOrSrc) return null;
  return BY_FILE.get(keyOf(idOrSrc))?.face ?? null;
}

export const CLOCK_CHARM_IDS = Object.keys(CLOCK_FACES);

export function isClockCharm(idOrSrc: string | undefined): boolean {
  return clockFaceFor(idOrSrc) !== null;
}
