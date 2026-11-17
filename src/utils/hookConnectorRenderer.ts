//
//  hookConnectorRenderer.ts
//  OrbitKeeps (Transcription of Hangly's HookConnectorRenderer.cs & HookConnector.cs)
//
//  The metal hardware that joins the rope to a charm's hook: an end cap and a jump ring.
//  Linked through, not laid over: the far half of the jump ring is drawn before the charm,
//  and the near half after, so the charm's own loop physically loops through the ring.
//

import { RopeStyle } from '../components/Physics/RealisticHangingCharm';
import { CHARM_ANCHORS } from '../data/charmAnchors';

/**
 * Metal finish for each rope style, matching Hangly's FinishOf(RopeStyle style).
 */
export type ConnectorFinish = 'gold' | 'brass' | 'gunmetal' | 'neon' | 'silver';

export function getFinishForRopeStyle(style: RopeStyle | string): ConnectorFinish {
  const s = String(style).toLowerCase().replace(/[^a-z]/g, '');
  if (s.includes('gold') || s.includes('thread') || s.includes('temple')) {
    return 'gold';
  }
  if (s.includes('leather') || s.includes('brass')) {
    return 'brass';
  }
  if (s.includes('midnight') || s.includes('gunmetal')) {
    return 'gunmetal';
  }
  if (s.includes('neon')) {
    return 'neon';
  }
  return 'silver';
}

/**
 * The charms drawn with a hook, ring or loop at their top for the cord to be tied to.
 * Transcribed directly from Hangly's CharmHooks.cs.
 */
export const CHARM_HOOK_IDS = new Set<string>([
  // Classics
  'circle',
  'heart',
  'diamond',
  'horseshoe',
  'camera',
  'star',

  // Collection
  'ghanta',
  'scarab',
  'dreamCatcher',
  'templeBell',
  'vinayagarCoin',
  'omSymbol',
  'vel',
  'rudraksha',
  'allahPendant',
  'himmeli',
  'daruma',
  'panchangJie',
  'karuppuStatue',

  // Heroes
  'captainAmericaShield',
  'ironManHelmet',
  'hulkFist',
  'batmanSymbol',
  'wonderWomanEmblem',
  'shazamLightning',

  // Football
  'ronaldoJersey',
  'messiJersey',
  'neymarJersey',
  'realMadridCrest',
  'fcBarcelonaCrest',

  // Anime and sagas
  'surveyCorpsEmblem',
  'cadetCorpsEmblem',
  'akatsukiCloud',
  'sharingan',
  'houseStark',
  'houseTargaryen',
  'houseLannister',

  // Sneakers
  'airJordan1Chicago',
  'airJordan1Bred',
  'airJordan3',
  'airJordan4FireRed',
  'airJordan5',
  'airJordan6Carmine',
  'airJordan11Concord',
  'offWhiteJordan1',
]);

/**
 * Check if a charm has a hook connector.
 * Charms hanging by their own cord (e.g., Spider-Man hanging by hand) or custom user uploads return false.
 */
export function charmHasHook(charmIdOrName: string, cordDrawn?: boolean): boolean {
  if (cordDrawn) return false;
  const clean = charmIdOrName.trim();
  const lower = clean.toLowerCase();

  // Spider-Man explicitly hangs by hand
  if (lower.includes('spider') || lower.includes('spiderman')) return false;

  // Custom user uploads hang directly unless designated
  if (lower.startsWith('custom-') || lower.includes('custom charm')) return false;

  // Check CHARM_HOOK_IDS
  if (CHARM_HOOK_IDS.has(clean)) return true;

  // Check CHARM_ANCHORS table
  if (CHARM_ANCHORS[clean]?.hasHook || CHARM_ANCHORS[clean]?.attachment === 'ring') {
    return true;
  }

  // Name matches for common hero charms with hooks
  const hookKeywords = [
    'hulk',
    'iron man',
    'ironman',
    'captain',
    'shield',
    'batman',
    'wonder woman',
    'crest',
    'bell',
    'coin',
    'pendant',
    'emblem',
    'jersey',
  ];
  return hookKeywords.some((kw) => lower.includes(kw));
}

/**
 * Geometric measurements from Hangly's HookConnector.cs.
 */
export const CapMetrics = {
  Aspect: 0.474, // width / height
  EyeletTop: 0.772,
  EyeletBottom: 0.905,
  RopeEnd: 0.2, // where rope tucks inside the cap
} as const;

export const RingMetrics = {
  Aspect: 0.6, // width / height
  Top: 0.008,
  OpeningTop: 0.187,
  OpeningBottom: 0.82,
  OpeningLeft: 0.317,
  OpeningRight: 0.69,
} as const;

export interface ConnectorPlacement {
  ringX: number;
  ringY: number;
  ringWidth: number;
  ringHeight: number;
  hasCap: boolean;
  capX: number;
  capY: number;
  capWidth: number;
  capHeight: number;
  ropeEndY: number; // local Y where the rope ends inside the hardware
}

/**
 * Compute the hardware dimensions and placement in the charm's local anchor space.
 * (0, 0) is the charm's anchor point where the charm loop meets the jump ring.
 */
export function computeConnectorPlacement(
  charmWidth: number,
  charmHeight: number,
  isChained: boolean = false,
  forceCap?: boolean
): ConnectorPlacement {
  const longest = Math.max(charmWidth, charmHeight);
  // Scale jump ring relative to charm size: fine jewellery finding, small, charm is the hero
  const ringHeight = Math.max(16, Math.min(22, longest * 0.14));
  const ringWidth = ringHeight * RingMetrics.Aspect;

  // The jump ring's bottom opening rests on the charm's hook anchor (0, 0)
  const ringX = -ringWidth / 2;
  const ringY = -RingMetrics.OpeningBottom * ringHeight;

  // For cord ropes (Thread, Leather, Midnight, Neon, etc.), charms with a hook
  // hang from a metal end cap whose eyelet holds the jump ring (matching Hangly and reference images).
  // Only chain ropes connect link-to-ring without an end cap.
  const hasCap = forceCap !== undefined ? forceCap : !isChained;
  let capX = 0;
  let capY = 0;
  let capWidth = 0;
  let capHeight = 0;
  // Where the rope enters the hardware
  let ropeEndY = ringY + (RingMetrics.Top + RingMetrics.OpeningTop) * 0.5 * ringHeight;

  if (hasCap) {
    capHeight = ringHeight * 0.85;
    capWidth = capHeight * CapMetrics.Aspect;
    const ringOpeningTop = ringY + RingMetrics.OpeningTop * ringHeight;
    capY = ringOpeningTop - CapMetrics.EyeletBottom * capHeight;
    capX = -capWidth / 2;
    // Rope enters the top of the cap and extends down into the cap cylinder so its cut end is hidden
    ropeEndY = capY + CapMetrics.RopeEnd * capHeight;
  }

  return {
    ringX,
    ringY,
    ringWidth,
    ringHeight,
    hasCap,
    capX,
    capY,
    capWidth,
    capHeight,
    ropeEndY,
  };
}

/**
 * Singleton cache for connector bitmaps.
 */
class ConnectorImageCache {
  private cache = new Map<string, HTMLImageElement>();
  private loaded = new Set<string>();

  public get(name: string): HTMLImageElement | null {
    if (this.cache.has(name)) {
      const img = this.cache.get(name)!;
      return img.complete && img.naturalWidth > 0 ? img : null;
    }

    if (typeof window === 'undefined') return null;

    const img = new Image();
    img.src = `/connectors/${name}.png`;
    img.onload = () => {
      this.loaded.add(name);
    };
    this.cache.set(name, img);
    return null;
  }

  public preloadAll(): void {
    if (typeof window === 'undefined') return;
    const finishes: ConnectorFinish[] = ['gold', 'brass', 'gunmetal', 'neon', 'silver'];
    finishes.forEach((f) => {
      this.get(`ring-${f}`);
      this.get(`cap-${f}`);
    });
  }
}

export const connectorCache = new ConnectorImageCache();
if (typeof window !== 'undefined') {
  connectorCache.preloadAll();
}

/**
 * Draw the far (back) half of the jump ring.
 * MUST be drawn BEFORE the charm artwork so the charm's own metal loop covers it!
 */
export function drawConnectorBack(
  ctx: CanvasRenderingContext2D,
  placement: ConnectorPlacement,
  finish: ConnectorFinish
): void {
  const ringImg = connectorCache.get(`ring-${finish}`);
  if (!ringImg) return;

  const { ringX, ringY, ringWidth, ringHeight } = placement;

  ctx.save();
  // Clip to the FAR (right) half of the jump ring
  ctx.beginPath();
  ctx.rect(ringX + ringWidth * 0.48, ringY - 20, ringWidth * 1.5, ringHeight + 40);
  ctx.clip();

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(ringImg, ringX, ringY, ringWidth, ringHeight);
  ctx.restore();
}

/**
 * Draw the cap, then the near (front) half of the jump ring.
 * MUST be drawn AFTER the charm artwork so the near half covers the charm's loop and cap eyelet!
 */
export function drawConnectorFront(
  ctx: CanvasRenderingContext2D,
  placement: ConnectorPlacement,
  finish: ConnectorFinish
): void {
  const ringImg = connectorCache.get(`ring-${finish}`);
  const capImg = connectorCache.get(`cap-${finish}`);

  const { ringX, ringY, ringWidth, ringHeight, hasCap, capX, capY, capWidth, capHeight } =
    placement;

  // 1. Draw End Cap if present
  if (hasCap && capImg) {
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(capImg, capX, capY, capWidth, capHeight);
    ctx.restore();
  }

  // 2. Draw NEAR (left) half of jump ring over the charm's bar and the cap's eyelet
  if (ringImg) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(ringX - ringWidth, ringY - 20, ringWidth * 1.52, ringHeight + 40);
    ctx.clip();

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(ringImg, ringX, ringY, ringWidth, ringHeight);
    ctx.restore();
  }
}
