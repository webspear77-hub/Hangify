import React, { useEffect, useRef, useState, useCallback } from 'react';
import { sound, getCharmSound, SoundPolicy } from '../../utils/sound';
import { ALL_CHARMS_CATALOG } from '../../data/charmsCatalog';
import { getCharmAnchor } from '../../data/charmAnchors';
import {
  getFinishForRopeStyle,
  charmHasHook,
  computeConnectorPlacement,
  type ConnectorPlacement,
} from '../../utils/hookConnectorRenderer';
import { globalFrameAudit, LiveObjects } from '../../utils/frameAudit';
import { DisplayTiming } from '../../utils/displayTiming';
import { getAssetUrl } from '../../utils/assetUrl';
import { clockFaceFor } from '../../data/clockCharms';
import ClockHandsOverlay from './ClockHandsOverlay';

export type RopeStyle =
  | 'thread'
  | 'leather'
  | 'gold-chain'
  | 'silver-chain'
  | 'neon'
  | 'spider-thread'
  | 'midnight-cord'
  | 'temple-thread'
  | 'silver-cord'
  | 'cotton'
  | 'crystal'
  | 'custom';

export interface CharmConfig {
  src: string;
  width: number;
  height: number;
  attachOffsetX: number;
  attachOffsetY: number;
  anchorXRatio?: number;
  anchorYRatio?: number;
  exitXRatio?: number;
  exitYRatio?: number;
  aspect?: number;
  name?: string;
  cordDrawn?: boolean;
  hasHook?: boolean;
}

export const CHARM_PRESETS: Record<string, CharmConfig> = {
  // Hero & Card Presets
  'spiderman-swinging': {
    src: '/charms/Spider-Man Swinging.svg',
    width: 76,
    height: 108,
    attachOffsetX: 0,
    attachOffsetY: 0,
    anchorXRatio: 0.2977,
    anchorYRatio: 0.0,
    exitXRatio: 0.304,
    exitYRatio: 0.991,
    name: 'Spider-Man Swinging',
    cordDrawn: true,
  },
  'spiderman-hanging': {
    src: '/charms/Spider-Man.svg',
    width: 80,
    height: 124,
    attachOffsetX: 0,
    attachOffsetY: 0,
    anchorXRatio: 0.50,
    anchorYRatio: 0.0,
    exitXRatio: 0.50,
    exitYRatio: 0.991,
    name: 'Spider-Man',
    cordDrawn: false,
  },
  'spiderman': {
    src: '/charms/Spider-Man.svg',
    width: 80,
    height: 124,
    attachOffsetX: 0,
    attachOffsetY: 0,
    anchorXRatio: 0.50,
    anchorYRatio: 0.0,
    exitXRatio: 0.50,
    exitYRatio: 0.991,
    name: 'Spider-Man',
  },
  'ronaldo-bicycle-kick': {
    src: '/charms/Ronaldo Bicycle Kick.svg',
    width: 95,
    height: 118,
    attachOffsetX: 0,
    attachOffsetY: 0,
    anchorXRatio: 0.8561,
    anchorYRatio: 0.0011,
    exitXRatio: 0.1671,
    exitYRatio: 0.9989,
    aspect: 0.8073,
    name: 'Ronaldo Bicycle Kick',
  },
  'ronaldoBicycleKick': {
    src: '/charms/Ronaldo Bicycle Kick.svg',
    width: 95,
    height: 118,
    attachOffsetX: 0,
    attachOffsetY: 0,
    anchorXRatio: 0.8561,
    anchorYRatio: 0.0011,
    exitXRatio: 0.1671,
    exitYRatio: 0.9989,
    aspect: 0.8073,
    name: 'Ronaldo Bicycle Kick',
  },
  'spiderman-climbing': {
    src: '/charms/spiderman-climbing.png',
    width: 90,
    height: 180,
    attachOffsetX: 0,
    attachOffsetY: 6,
    name: 'Spider-Man Climbing',
  },
  'spiderman-card3': {
    src: '/charms/spiderman.svg',
    width: 85,
    height: 132,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Spider-Man Card 3',
  },
  'bronze-warrior': {
    src: '/charms/karuppu.svg',
    width: 72,
    height: 174,
    attachOffsetX: 4.0,
    attachOffsetY: 0,
    name: 'Karuppu Bronze Statue',
  },

  // Collection 01 - Protection
  'evil-eye': {
    src: '/charms/evil-eye.svg',
    width: 82,
    height: 132,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Nazar Evil Eye',
  },
  'hamsa-hand': {
    src: '/charms/hamsa-hand.svg',
    width: 71,
    height: 135,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Golden Hamsa Hand',
  },
  'lemon-chillies': {
    src: '/charms/lemon-chillies.svg',
    width: 95,
    height: 132,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Lemon & Chillies',
  },

  // Collection 02 - Marvel
  'hulk': {
    src: '/charms/Hulk.svg',
    width: 90,
    height: 90,
    attachOffsetX: 0,
    attachOffsetY: 0,
    anchorXRatio: 0.5085,
    anchorYRatio: 0.0,
    exitXRatio: 0.5339,
    exitYRatio: 0.9982,
    name: 'Hulk Fist',
  },
  'captain-shield': {
    src: '/charms/Captain-America.svg',
    width: 92,
    height: 104,
    attachOffsetX: 0,
    attachOffsetY: 0,
    anchorXRatio: 0.5081,
    anchorYRatio: 0.0054,
    exitXRatio: 0.5142,
    exitYRatio: 0.9982,
    name: 'Captain America',
  },
  'captain-america': {
    src: '/charms/Captain-America.svg',
    width: 92,
    height: 104,
    attachOffsetX: 0,
    attachOffsetY: 0,
    anchorXRatio: 0.5081,
    anchorYRatio: 0.0054,
    exitXRatio: 0.5142,
    exitYRatio: 0.9982,
    name: 'Captain America',
  },
  'ironman-helmet': {
    src: '/charms/Iron-Man.svg',
    width: 82,
    height: 130,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Iron Man Helmet',
  },
  'iron-man': {
    src: '/charms/Iron-Man.svg',
    width: 82,
    height: 130,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Iron Man',
  },
  'thor-hammer': {
    src: '/charms/thor-hammer.svg',
    width: 74,
    height: 135,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Thor Mjölnir',
  },
  'stormbreaker': {
    src: '/charms/Stormbreaker.svg',
    width: 82,
    height: 155,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Stormbreaker',
  },
  'doctor-doom': {
    src: '/charms/Doctor Doom.svg',
    width: 78,
    height: 155,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Doctor Doom',
  },
  'deadpool-wolverine': {
    src: '/charms/Deadpool and Wolverine.svg',
    width: 95,
    height: 135,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Deadpool and Wolverine',
  },
  'eye-of-agamotto': {
    src: '/charms/Eye of Agamotto.svg',
    width: 88,
    height: 92,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Eye of Agamotto',
  },
  'spiderman-gwen': {
    src: '/charms/Spider-Man and Gwen.svg',
    width: 76,
    height: 155,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Spider-Man and Gwen',
  },

  // Collection 03 - DC
  'batman-emblem': {
    src: '/charms/batman-emblem.svg',
    width: 95,
    height: 62,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Bat-Man Emblem',
  },
  'superman-shield': {
    src: '/charms/superman-shield.svg',
    width: 92,
    height: 90,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Super-Man Shield',
  },
  'wonderwoman-tiara': {
    src: '/charms/wonderwoman-tiara.svg',
    width: 92,
    height: 85,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Wonder Woman Tiara',
  },

  // Collection 04 - Spirituality
  'muruga-vel': {
    src: '/charms/muruga-vel.svg',
    width: 42,
    height: 208,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Muruga Vel',
  },
  'ganesha-medallion': {
    src: '/charms/vinayaga.svg',
    width: 85,
    height: 150,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Vinayaga Medallion',
  },
  'vinayaga': {
    src: '/charms/vinayaga.svg',
    width: 85,
    height: 150,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Vinayaga Medallion',
  },
  'om': {
    src: '/charms/om.svg',
    width: 77,
    height: 135,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Sacred OM',
  },

  // Collection 05 - BTS
  'bts-v': {
    src: '/charms/bts-v.svg',
    width: 50,
    height: 165,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'BTS V',
  },
  'bts-jungkook': {
    src: '/charms/bts-jungkook.svg',
    width: 65,
    height: 175,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'BTS Jungkook',
  },
  'bts-jin': {
    src: '/charms/bts-jin.svg',
    width: 62,
    height: 165,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'BTS Jin',
  },

  // Collection 06 - Football Legends
  'ronaldo-7': {
    src: '/charms/ronaldo-7.svg',
    width: 92,
    height: 120,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Ronaldo 7',
  },
  'messi-10': {
    src: '/charms/messi-10.svg',
    width: 92,
    height: 122,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Messi 10',
  },
  'neymar-10': {
    src: '/charms/neymar-10.svg',
    width: 92,
    height: 118,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Neymar 10',
  },

  // Collection 07 - Music Legends
  'billie-eilish': {
    src: '/charms/billie-eilish.svg',
    width: 79,
    height: 135,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Billie Eilish',
  },
  'xxxtentacion': {
    src: '/charms/xxxtentacion.svg',
    width: 65,
    height: 137,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'XXXTentacion',
  },
  'michael-jackson': {
    src: '/charms/michael-jackson.svg',
    width: 70,
    height: 135,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Michael Jackson',
  },

  // Collection 08 - Friends
  'rachel-green': {
    src: '/charms/rachel-green.svg',
    width: 60,
    height: 170,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Rachel Green',
  },
  'monica-geller': {
    src: '/charms/monica-geller.svg',
    width: 55,
    height: 175,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Monica Geller',
  },
  'ross-geller': {
    src: '/charms/ross-geller.svg',
    width: 65,
    height: 167,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Ross Geller',
  },

  // Collection 09 - Breaking Bad
  'walter-white': {
    src: '/charms/walter-white.svg',
    width: 65,
    height: 157,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Walter White',
  },
  'jesse-pinkman': {
    src: '/charms/jesse-pinkman.svg',
    width: 60,
    height: 165,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Jesse Pinkman',
  },
  'saul-goodman': {
    src: '/charms/saul-goodman.svg',
    width: 65,
    height: 180,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Saul Goodman',
  },

  // Collection 10 - Stranger Things
  'eleven': {
    src: '/charms/eleven.svg',
    width: 60,
    height: 175,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Eleven',
  },
  'mike-wheeler': {
    src: '/charms/mike-wheeler.svg',
    width: 60,
    height: 175,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Mike Wheeler',
  },
  'dustin-henderson': {
    src: '/charms/dustin-henderson.svg',
    width: 65,
    height: 145,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Dustin Henderson',
  },

  // Collection 11 - One Piece
  'luffy': {
    src: '/charms/luffy.svg',
    width: 97,
    height: 135,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Monkey D. Luffy',
  },
  'zoro': {
    src: '/charms/zoro.svg',
    width: 95,
    height: 96,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Roronoa Zoro',
  },
  'nami': {
    src: '/charms/nami.svg',
    width: 85,
    height: 135,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Nami',
  },

  // Collection 12 - Harry Potter
  'harry-potter': {
    src: '/charms/harry-potter.svg',
    width: 65,
    height: 140,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Harry Potter',
  },
  'hermione-granger': {
    src: '/charms/hermione-granger.svg',
    width: 65,
    height: 144,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Hermione Granger',
  },
  'ron-weasley': {
    src: '/charms/ron-weasley.svg',
    width: 65,
    height: 144,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Ron Weasley',
  },

  // Collection 13 - Ben 10
  'ben-tennyson': {
    src: '/charms/ben-tennyson.svg',
    width: 65,
    height: 148,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Ben Tennyson',
  },
  'four-arms': {
    src: '/charms/four-arms.svg',
    width: 100,
    height: 135,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Four Arms',
  },
  'heatblast': {
    src: '/charms/heatblast.svg',
    width: 83,
    height: 135,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Heatblast',
  },

  // Collection 14 - Attack on Titan
  'eren-yeager': {
    src: '/charms/eren-yeager.svg',
    width: 100,
    height: 135,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Eren Yeager',
  },
  'mikasa-ackerman': {
    src: '/charms/mikasa-ackerman.svg',
    width: 83,
    height: 135,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Mikasa Ackerman',
  },
  'levi-ackerman': {
    src: '/charms/levi-ackerman.svg',
    width: 95,
    height: 125,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Levi Ackerman',
  },

  // Collection 15 - Naruto
  'naruto-uzumaki': {
    src: '/charms/naruto-uzumaki.svg',
    width: 84,
    height: 135,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Naruto Uzumaki',
  },
  'sasuke-uchiha': {
    src: '/charms/sasuke-uchiha.svg',
    width: 80,
    height: 135,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Sasuke Uchiha',
  },
  'kakashi-hatake': {
    src: '/charms/kakashi-hatake.svg',
    width: 65,
    height: 150,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Kakashi Hatake',
  },

  // Collection 16 - Game of Thrones
  'jon-snow': {
    src: '/charms/jon-snow.svg',
    width: 95,
    height: 111,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Jon Snow',
  },
  'daenerys-targaryen': {
    src: '/charms/daenerys-targaryen.svg',
    width: 84,
    height: 120,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Daenerys Targaryen',
  },
  'tyrion-lannister': {
    src: '/charms/tyrion-lannister.svg',
    width: 68,
    height: 120,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Tyrion Lannister',
  },

  // Collection 19 - Classic
  'classic-bead': {
    src: '/charms/classic-bead.svg',
    width: 82,
    height: 109,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Classic Bead',
  },
  'classic-star': {
    src: '/charms/classic-star.svg',
    width: 100,
    height: 108,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Classic Star',
  },
  'classic-heart': {
    src: '/charms/classic-heart.svg',
    width: 96,
    height: 103,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Rose Quartz Heart',
  },

  // Collection 20 - Luck & Fortune
  'panchang-jie': {
    src: '/charms/panchang-jie.svg',
    width: 63,
    height: 140,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Pánchángjié Knot',
  },
  'daruma': {
    src: '/charms/daruma.svg',
    width: 72,
    height: 140,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Daruma Doll',
  },
  'maneki-neko': {
    src: '/charms/maneki-neko.svg',
    width: 70,
    height: 144,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Maneki-neko Lucky Cat',
  },

  // Collection 21 - Ritual & Home
  'ghanta': {
    src: '/charms/ghanta.svg',
    width: 72,
    height: 140,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Ghanta Temple Bell',
  },
  'himmeli': {
    src: '/charms/himmeli.svg',
    width: 74,
    height: 145,
    attachOffsetX: 0,
    attachOffsetY: 0,
    name: 'Himmeli Brass Mobile',
  },
};

export interface CharmRenderInfo {
  x: number;
  y: number;
  angle: number;
  width: number;
  height: number;
  src?: string;
  name?: string;
  anchorXRatio?: number;
  anchorYRatio?: number;
  hasHook?: boolean;
  cordDrawn?: boolean;
}

export function isPointInCharm(
  px: number,
  py: number,
  c: {
    x: number;
    y: number;
    angle: number;
    width: number;
    height: number;
    anchorXRatio?: number;
    anchorYRatio?: number;
  },
  padding = 18
): boolean {
  const dx = px - c.x;
  const dy = py - c.y;
  const cos = Math.cos(c.angle);
  const sin = Math.sin(c.angle);
  // Transform to un-rotated local charm coordinates
  const localX = dx * cos - dy * sin;
  const localY = dx * sin + dy * cos;

  const anchorX = (c.anchorXRatio ?? 0.5) * c.width;
  const anchorY = (c.anchorYRatio ?? 0.0) * c.height;

  // Exact rectangular bounds of charm image plus generous padding for edge/boundary hit
  const minX = -anchorX - padding;
  const maxX = c.width - anchorX + padding;
  const minY = -anchorY - padding;
  const maxY = c.height - anchorY + padding;

  return localX >= minX && localX <= maxX && localY >= minY && localY <= maxY;
}

export interface RealisticHangingCharmProps {
  charmId?: string;
  charmIds?: string[];
  customCharm?: CharmConfig;
  ropeLength?: number;
  ropeStyle?: RopeStyle;
  ropeWidth?: number;
  anchorXOffset?: number;
  anchorXRatio?: number;
  anchorYOffset?: number;
  initialSwing?: number;
  interactive?: boolean;
  className?: string;
  onNudge?: () => void;
  scale?: number;
  isElastic?: boolean;
  mouseInteraction?: 'normal' | 'reactive';
  onCharmsRendered?: (charms: CharmRenderInfo[]) => void;
}

// ─────────────────────────────────────────────────────────────────────────────
// OFFICIAL HANGLY PHOTOGRAPHIC ROPE SYSTEM
// Seamless photographic textures from Hangly (public/ropes/thread.png, etc.)
// ─────────────────────────────────────────────────────────────────────────────

export const ROPE_IMAGE_PATHS: Record<string, string> = {
  'thread': '/ropes/thread.png',
  'leather': '/ropes/leather.png',
  'gold-chain': '/ropes/goldChain.png',
  'silver-chain': '/ropes/silverChain.png',
  'neon': '/ropes/neon.png',
  'spider-thread': '/ropes/spiderThread.png',
  'midnight-cord': '/ropes/midnightCord.png',
  'temple-thread': '/ropes/templeThread.png',
  'silver-cord': '/ropes/silverCord.png',
  // Backward-compatibility aliases
  'cotton': '/ropes/midnightCord.png',
  'custom': '/ropes/templeThread.png',
  'crystal': '/ropes/silverCord.png',
};

export function getDefaultRopeWidth(style: RopeStyle): number {
  switch (style) {
    case 'spider-thread':
      return 3.5;
    case 'gold-chain':
    case 'silver-chain':
      return 9.5;
    case 'leather':
      return 8.5;
    case 'neon':
      return 7.5;
    case 'thread':
      return 8.5;
    case 'midnight-cord':
    case 'cotton':
      return 8.5;
    case 'temple-thread':
    case 'custom':
      return 8.5;
    case 'silver-cord':
    case 'crystal':
      return 8.5;
    default:
      return 8.5;
  }
}


// Helper to generate natural smooth spline points for cords between stacked charms
function getCurvedConnectorPoints(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  angle1: number,
  angle2: number,
  sway = 0,
  numPts = 22
): { x: number; y: number }[] {
  if (!Number.isFinite(x1) || !Number.isFinite(y1) || !Number.isFinite(x2) || !Number.isFinite(y2)) {
    return [];
  }
  const a1 = Number.isFinite(angle1) ? angle1 : 0;
  const a2 = Number.isFinite(angle2) ? angle2 : 0;
  const rawSway = Number.isFinite(sway) ? sway : 0;

  const dx = x2 - x1;
  const dy = y2 - y1;
  const d = Math.hypot(dx, dy) || 0.001;

  // Tangent projection along the exit and entry orientations:
  // Upper charm exit tangent points in direction (sin(angle1), cos(angle1))
  // Lower charm entry tangent arrives from direction (sin(angle2), cos(angle2))
  // Scales with distance matching top rope spline handle (chordDist * 0.38)
  const handle = Math.max(4, Math.min(d * 0.38, 30));

  // Normal vector perpendicular to chord
  const normX = dy / d;
  const normY = -dx / d;

  // Natural dynamic whip sway matching top rope dynamic curve flexibility
  const maxSway = Math.max(2, Math.min(14, d * 0.28));
  const safeSway = Math.max(-maxSway, Math.min(maxSway, rawSway));

  const cp1X = x1 + Math.sin(a1) * handle + normX * safeSway * 0.5;
  const cp1Y = y1 + Math.cos(a1) * handle + normY * safeSway * 0.5;
  const cp2X = x2 - Math.sin(a2) * handle + normX * safeSway * 0.5;
  const cp2Y = y2 - Math.cos(a2) * handle + normY * safeSway * 0.5;

  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < numPts; i++) {
    const t = i / (numPts - 1);
    const it = 1 - t;
    // Cubic Bezier base path ensuring smooth tangency with upper and lower charm
    const x = it * it * it * x1 + 3 * it * it * t * cp1X + 3 * it * t * t * cp2X + t * t * t * x2;
    const y = it * it * it * y1 + 3 * it * it * t * cp1Y + 3 * it * t * t * cp2Y + t * t * t * y2;
    pts.push({ x, y });
  }
  return pts;
}

const ropeImageCache: Record<string, HTMLImageElement> = {};

function getRopeImage(style: RopeStyle): HTMLImageElement | null {
  const rawPath = ROPE_IMAGE_PATHS[style] || '/ropes/thread.png';
  const path = getAssetUrl(rawPath);
  let img = ropeImageCache[path] || ropeImageCache[rawPath];
  if (!img) {
    img = new Image();
    img.src = path;
    ropeImageCache[path] = img;
    ropeImageCache[rawPath] = img;
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

// Pre-load all 9 authentic textures immediately
if (typeof window !== 'undefined') {
  Object.values(ROPE_IMAGE_PATHS).forEach((src) => {
    const assetUrl = getAssetUrl(src);
    if (!ropeImageCache[assetUrl]) {
      const img = new Image();
      img.src = assetUrl;
      ropeImageCache[src] = img;
      ropeImageCache[assetUrl] = img;
    }
  });
}

function drawPhotographicRope(
  ctx: CanvasRenderingContext2D,
  pointsOrP0: { x: number; y: number }[] | { x: number; y: number },
  p1OrStyle: { x: number; y: number } | RopeStyle,
  styleOrWidth?: RopeStyle | number,
  ropeWidthOrNothing?: number
): boolean {
  let points: { x: number; y: number }[];
  let style: RopeStyle;
  let ropeWidth: number;

  if (Array.isArray(pointsOrP0)) {
    points = pointsOrP0;
    style = p1OrStyle as RopeStyle;
    ropeWidth = (styleOrWidth as number) ?? 8.5;
  } else {
    points = [pointsOrP0, p1OrStyle as { x: number; y: number }];
    style = styleOrWidth as RopeStyle;
    ropeWidth = ropeWidthOrNothing ?? 8.5;
  }

  if (points.length < 2) return true;
  for (let i = 0; i < points.length; i++) {
    if (!Number.isFinite(points[i].x) || !Number.isFinite(points[i].y)) return false;
  }

  const img = getRopeImage(style);
  if (!img) {
    // If image is still decoding, draw lit wire as immediate fallback
    drawDelicateLitCord(ctx, points, style, ropeWidth);
    return false;
  }

  // 1. Soft 3D Drop Shadow offset slightly to the right and down along curved path
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(points[0].x + 1.2, points[0].y + 1.6);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x + 1.2, points[i].y + 1.6);
  }
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.lineWidth = ropeWidth + 1.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 4;
  ctx.stroke();
  ctx.restore();

  // 2. Special glow for Neon filament
  if (style === 'neon') {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.strokeStyle = '#FF7817';
    ctx.lineWidth = ropeWidth * 1.35;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = '#FF7817';
    ctx.shadowBlur = 14;
    ctx.stroke();
    ctx.restore();
  }

  // 3. Tile photographic texture continuously along each small segment
  const tileH = img.naturalHeight * (ropeWidth / img.naturalWidth);
  const ratio = img.naturalHeight / tileH;

  // Calculate total path length so texture is laid from the charm upward (Hangly rule:
  // "laid from the figure upward, so its end is where the artwork has it;
  // when cord is shorter taking upward, the top of it does not show/hides into top edge")
  let totalLen = 0;
  for (let i = 0; i < points.length - 1; i++) {
    totalLen += Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y);
  }
  let accumDist = (tileH * 10000 - totalLen) % tileH;
  if (accumDist < 0) accumDist += tileH;

  for (let i = 0; i < points.length - 1; i++) {
    const pA = points[i];
    const pB = points[i + 1];
    const dx = pB.x - pA.x;
    const dy = pB.y - pA.y;
    const segLen = Math.hypot(dx, dy);
    if (segLen < 0.05) continue;

    const angle = Math.atan2(-dx, dy);

    ctx.save();
    ctx.translate(pA.x, pA.y);
    ctx.rotate(angle);

    let curSrcY = Math.max(0, Math.min(img.naturalHeight - 0.05, (accumDist % tileH) * ratio));
    let remainSegLen = segLen;
    let drawOffset = 0;
    let guard = 0;

    while (remainSegLen > 0.02 && guard++ < 100) {
      const availSrcH = img.naturalHeight - curSrcY;
      const maxDrawH = availSrcH / ratio;
      if (maxDrawH <= 0.001) break;
      const sliceDrawH = Math.min(remainSegLen, maxDrawH);
      const sliceSrcH = sliceDrawH * ratio;

      if (sliceSrcH > 0.01 && sliceDrawH > 0.01) {
        ctx.drawImage(
          img,
          0,
          curSrcY,
          img.naturalWidth,
          sliceSrcH,
          -ropeWidth / 2,
          drawOffset,
          ropeWidth,
          sliceDrawH + 0.55
        );
      }

      drawOffset += sliceDrawH;
      remainSegLen -= sliceDrawH;
      curSrcY = 0;
    }

    ctx.restore();
    accumDist += segLen;
  }

  return true;
}

// ─────────────────────────────────────────────────────────────────────────────
// DELICATE LIT CORD RENDERER (Authentic Slender Hangly Wire)
// ─────────────────────────────────────────────────────────────────────────────

function drawDelicateLitCord(
  ctx: CanvasRenderingContext2D,
  pointsOrP0: { x: number; y: number }[] | { x: number; y: number },
  p1OrStyle: { x: number; y: number } | RopeStyle,
  styleOrWidth?: RopeStyle | number,
  ropeWidthOrNothing?: number
) {
  let points: { x: number; y: number }[];
  let style: RopeStyle;
  let ropeWidth: number;

  if (Array.isArray(pointsOrP0)) {
    points = pointsOrP0;
    style = p1OrStyle as RopeStyle;
    ropeWidth = (styleOrWidth as number) ?? 1.2;
  } else {
    points = [pointsOrP0, p1OrStyle as { x: number; y: number }];
    style = styleOrWidth as RopeStyle;
    ropeWidth = ropeWidthOrNothing ?? 1.2;
  }

  if (points.length < 2) return;

  // 1. Soft directional ambient drop shadow
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(points[0].x + 0.7, points[0].y + 0.9);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x + 0.7, points[i].y + 0.9);
  }
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = ropeWidth + 0.8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();

  // 2. Base wire body
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (style === 'spider-thread') {
    ctx.strokeStyle = 'rgba(235, 245, 255, 0.9)';
    ctx.lineWidth = Math.max(0.9, ropeWidth * 0.85);
  } else if (style === 'leather') {
    ctx.strokeStyle = '#3E1C0C';
    ctx.lineWidth = ropeWidth;
  } else if (style === 'silver-chain') {
    ctx.strokeStyle = '#B0B5BD';
    ctx.lineWidth = Math.max(1.3, ropeWidth * 1.2);
  } else if (style === 'neon') {
    ctx.strokeStyle = '#FF7817';
    ctx.lineWidth = ropeWidth * 1.3;
    ctx.shadowColor = '#FF7817';
    ctx.shadowBlur = 5;
  } else {
    ctx.strokeStyle = '#B8860B';
    ctx.lineWidth = ropeWidth;
  }
  ctx.stroke();

  // 3. Lit core highlight
  if (style !== 'spider-thread' && style !== 'neon') {
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.strokeStyle = style === 'leather' ? '#783A1B' : style === 'silver-chain' ? '#FFFFFF' : '#FEF08A';
    ctx.lineWidth = Math.max(0.5, ropeWidth * 0.45);
    ctx.stroke();
  }
  ctx.restore();
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENT: RealisticHangingCharm
// ─────────────────────────────────────────────────────────────────────────────

const CATALOG_CHARM_MAP = new Map<string, CharmConfig>();
ALL_CHARMS_CATALOG.forEach((item) => {
  const anchor = getCharmAnchor(item.id);
  const aspect = anchor.aspect || 0.75;
  const baseHeight = 118;
  let width: number;
  let height: number;
  if (aspect >= 1.0) {
    width = Math.round(baseHeight * Math.min(1.45, aspect));
    height = Math.round(width / aspect);
  } else {
    height = Math.round(baseHeight);
    width = Math.round(height * aspect);
  }

  const cfg: CharmConfig = {
    src: item.icon,
    width,
    height,
    attachOffsetX: 0,
    attachOffsetY: 0,
    anchorXRatio: anchor.anchorX,
    anchorYRatio: anchor.anchorY,
    exitXRatio: anchor.exitX,
    exitYRatio: anchor.exitY,
    aspect,
    name: item.name,
    hasHook: anchor.hasHook ?? charmHasHook(item.id),
  };
  CATALOG_CHARM_MAP.set(item.id, cfg);
  CATALOG_CHARM_MAP.set(item.id.toLowerCase(), cfg);
  CATALOG_CHARM_MAP.set(item.id.toLowerCase().replace(/[^a-z0-9]/g, ''), cfg);
});

export function registerCustomCharmConfig(id: string, cfg: CharmConfig) {
  CATALOG_CHARM_MAP.set(id, cfg);
  CATALOG_CHARM_MAP.set(id.toLowerCase(), cfg);
  CATALOG_CHARM_MAP.set(id.toLowerCase().replace(/[^a-z0-9]/g, ''), cfg);
}

// Helper to reliably find charm configuration across memory maps, ALL_CHARMS_CATALOG, and localStorage
export function resolveCharmConfig(id: string): CharmConfig | null {
  if (!id) return null;
  const canonicalId = LEGACY_ALIASES[id] || id;
  const cleanKey = canonicalId.toLowerCase().replace(/[^a-z0-9]/g, '');

  // 1. In-memory CATALOG_CHARM_MAP
  const fromMap =
    CATALOG_CHARM_MAP.get(canonicalId) ||
    CATALOG_CHARM_MAP.get(id) ||
    CATALOG_CHARM_MAP.get(cleanKey);
  if (fromMap && fromMap.src && !fromMap.src.endsWith(`${id}.svg`)) {
    return fromMap;
  }

  // 2. ALL_CHARMS_CATALOG (where registerCustomCharm adds charms)
  const fromCatalog = ALL_CHARMS_CATALOG.find(
    (c) => c.id === id || c.id === canonicalId || c.id.toLowerCase() === cleanKey
  );
  if (fromCatalog && fromCatalog.icon) {
    const aspect = (fromCatalog.width && fromCatalog.height && fromCatalog.height > 0)
      ? fromCatalog.width / fromCatalog.height
      : 0.8;
    const baseHeight = 118;
    const height = aspect >= 1.0 ? Math.round((baseHeight * Math.min(1.45, aspect)) / aspect) : baseHeight;
    const width = aspect >= 1.0 ? Math.round(baseHeight * Math.min(1.45, aspect)) : Math.round(baseHeight * aspect);
    const anchor = getCharmAnchor(id) || getCharmAnchor(canonicalId);
    const cfg: CharmConfig = {
      src: fromCatalog.icon,
      width: fromCatalog.width || width,
      height: fromCatalog.height || height,
      attachOffsetX: 0,
      attachOffsetY: 0,
      anchorXRatio: fromCatalog.anchorXRatio ?? anchor?.anchorX ?? 0.5,
      anchorYRatio: fromCatalog.anchorYRatio ?? anchor?.anchorY ?? 0.0,
      exitXRatio: 0.5,
      exitYRatio: 1.0,
      aspect,
      name: fromCatalog.name || id,
      hasHook: false,
    };
    registerCustomCharmConfig(id, cfg);
    return cfg;
  }

  // 3. localStorage 'orbitkeeps_custom_charms' or 'orbitkeeps_desktop_config'
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem('orbitkeeps_custom_charms');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          const item = parsed.find((c: any) => c.id === id || c.id === canonicalId);
          if (item && item.icon) {
            const aspect = (item.width && item.height && item.height > 0) ? item.width / item.height : 0.8;
            const baseHeight = 118;
            const height = aspect >= 1.0 ? Math.round((baseHeight * Math.min(1.45, aspect)) / aspect) : baseHeight;
            const width = aspect >= 1.0 ? Math.round(baseHeight * Math.min(1.45, aspect)) : Math.round(baseHeight * aspect);
            const anchor = getCharmAnchor(id) || getCharmAnchor(canonicalId);
            const cfg: CharmConfig = {
              src: item.icon,
              width: item.width || width,
              height: item.height || height,
              attachOffsetX: 0,
              attachOffsetY: 0,
              anchorXRatio: item.anchorXRatio ?? anchor?.anchorX ?? 0.5,
              anchorYRatio: item.anchorYRatio ?? anchor?.anchorY ?? 0.0,
              exitXRatio: 0.5,
              exitYRatio: 1.0,
              aspect,
              name: item.name || id,
              hasHook: false,
            };
            registerCustomCharmConfig(id, cfg);
            if (!ALL_CHARMS_CATALOG.some((c) => c.id === id)) {
              ALL_CHARMS_CATALOG.unshift(item);
            }
            return cfg;
          }
        }
      }

      // Check orbitkeeps_desktop_config for customCharms array
      const desktopStored = localStorage.getItem('orbitkeeps_desktop_config');
      if (desktopStored) {
        const parsedDesk = JSON.parse(desktopStored);
        if (parsedDesk && Array.isArray(parsedDesk.customCharms)) {
          const item = parsedDesk.customCharms.find((c: any) => c.id === id || c.id === canonicalId);
          if (item && item.icon) {
            const aspect = (item.width && item.height && item.height > 0) ? item.width / item.height : 0.8;
            const baseHeight = 118;
            const height = aspect >= 1.0 ? Math.round((baseHeight * Math.min(1.45, aspect)) / aspect) : baseHeight;
            const width = aspect >= 1.0 ? Math.round(baseHeight * Math.min(1.45, aspect)) : Math.round(baseHeight * aspect);
            const cfg: CharmConfig = {
              src: item.icon,
              width: item.width || width,
              height: item.height || height,
              attachOffsetX: 0,
              attachOffsetY: 0,
              anchorXRatio: item.anchorXRatio ?? 0.5,
              anchorYRatio: item.anchorYRatio ?? 0.0,
              exitXRatio: 0.5,
              exitYRatio: 1.0,
              aspect,
              name: item.name || id,
              hasHook: false,
            };
            registerCustomCharmConfig(id, cfg);
            return cfg;
          }
        }
      }
    } catch {}
  }

  // 4. CHARM_PRESETS
  const preset = CHARM_PRESETS[id] || CHARM_PRESETS[canonicalId];
  if (preset) return preset;

  return null;
}

// Common legacy aliases
const LEGACY_ALIASES: Record<string, string> = {
  'hulk': 'hulkFist',
  'ironman-helmet': 'ironManHelmet',
  'spiderman-swinging': 'spiderManSwinging',
  'spiderman-hanging': 'spiderMan',
  'spiderman': 'spiderMan',
  'captain-shield': 'captainAmericaShield',
  'thor-hammer': 'thorHammer',
  'evil-eye': 'nazar',
  'ronaldo-bicycle-kick': 'ronaldoBicycleKick',
  'ronaldobicyclekick': 'ronaldoBicycleKick',
};

export const RealisticHangingCharm: React.FC<RealisticHangingCharmProps> = ({
  charmId,
  charmIds,
  customCharm,
  ropeLength = 160,
  ropeStyle = 'thread',
  ropeWidth,
  anchorXOffset = 0,
  anchorXRatio = 0.5,
  anchorYOffset = 0,
  initialSwing = 15,
  interactive = true,
  className = '',
  onNudge,
  scale = 1.0,
  isElastic = false,
  mouseInteraction = 'reactive',
  onCharmsRendered,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef    = useRef<HTMLCanvasElement>(null);
  const displayTimingRef = useRef<DisplayTiming>(new DisplayTiming());

  // Resolved list of charms to hang (1, 2, or 3)
  const resolvedCharmList: CharmConfig[] = React.useMemo(() => {
    if (customCharm) return [customCharm];
    const ids = charmIds && charmIds.length > 0 ? charmIds : [charmId || 'spiderManSwinging'];
    return ids.map((id) => {
      // 1. Try resolving via unified resolver (CATALOG_CHARM_MAP, ALL_CHARMS_CATALOG, localStorage)
      const resolved = resolveCharmConfig(id);
      if (resolved) return resolved;

      const canonicalId = LEGACY_ALIASES[id] || id;
      const cleanKey = canonicalId.toLowerCase().replace(/[^a-z0-9]/g, '');

      const anchor = getCharmAnchor(canonicalId) || getCharmAnchor(id) || getCharmAnchor(cleanKey);
      const aspect = anchor?.aspect || 0.75;
      const baseHeight = 118;
      const height = aspect >= 1.0 ? Math.round((baseHeight * Math.min(1.45, aspect)) / aspect) : baseHeight;
      const width = aspect >= 1.0 ? Math.round(baseHeight * Math.min(1.45, aspect)) : Math.round(baseHeight * aspect);

      const hasHook = anchor?.hasHook ?? charmHasHook(canonicalId);

      // Safety check: if id is a custom charm but wasn't found in memory/storage,
      // fallback to the most recent custom charm if available, instead of an unresolvable .svg!
      if (id.startsWith('custom-') || id.includes('custom')) {
        const fallbackCustom = ALL_CHARMS_CATALOG.find(
          (c) => (c.category === 'Your Own Charms' || c.tags?.includes('custom') || c.id.startsWith('custom-')) && c.icon && c.icon.startsWith('data:')
        );
        if (fallbackCustom && fallbackCustom.icon) {
          return {
            src: fallbackCustom.icon,
            width: fallbackCustom.width || width,
            height: fallbackCustom.height || height,
            attachOffsetX: 0,
            attachOffsetY: 0,
            anchorXRatio: fallbackCustom.anchorXRatio ?? 0.5,
            anchorYRatio: fallbackCustom.anchorYRatio ?? 0.0,
            exitXRatio: 0.5,
            exitYRatio: 1.0,
            aspect: (fallbackCustom.width && fallbackCustom.height) ? fallbackCustom.width / fallbackCustom.height : aspect,
            name: fallbackCustom.name || id,
            cordDrawn: false,
            hasHook: false,
          };
        }
      }

      return {
        src: `/charms/${canonicalId}.svg`,
        width,
        height,
        attachOffsetX: 0,
        attachOffsetY: 0,
        anchorXRatio: anchor?.anchorX ?? 0.5,
        anchorYRatio: anchor?.anchorY ?? 0.0,
        exitXRatio: anchor?.exitX ?? 0.5,
        exitYRatio: anchor?.exitY ?? 1.0,
        aspect,
        name: id,
        cordDrawn: false,
        hasHook,
      };
    });
  }, [charmId, charmIds, customCharm]);

  // ── Physics State ─────────────────────────────────────────────────────────
  // Hangly-accurate quadratic spline cord simulation:
  // - Dynamic lateral snake curve & whip inertia when moved sideways
  // - Hides into top ceiling edge when dragged upward (never folds excessively into hammock)
  // - Photographic rope textures mapped from charm upward (Hangly PictureRopeRenderer rule)
  // - Ultra-smooth harmonic pendulum swing when released
  const simRef = useRef<{
    angle: number;
    angularVelocity: number;
    angle2: number;
    angularVelocity2: number;
    angle3: number;
    angularVelocity3: number;
    isDragging: boolean;
    dragPos: { x: number; y: number };
    lastDragPos: { x: number; y: number };
    lastDragTime: number;
    dragVelocityX: number;
    swayX: number;
    swayVelocityX: number;
    sway2X: number;
    swayVelocity2X: number;
    sway3X: number;
    swayVelocity3X: number;
    releaseVelocity: number;
    idleTime: number;
    primaryNodes: { x: number; y: number }[];
    draggedIndex: number;
    dragOffset: { x: number; y: number };
  }>({
    angle: (initialSwing * Math.PI) / 180,  // radians (Charm 1)
    angularVelocity: 0,                    // rad/sec
    angle2: (initialSwing * Math.PI) / 180, // radians (Charm 2)
    angularVelocity2: 0,
    angle3: (initialSwing * Math.PI) / 180, // radians (Charm 3)
    angularVelocity3: 0,
    isDragging: false,
    dragPos: { x: 0, y: 0 },
    lastDragPos: { x: 0, y: 0 },
    lastDragTime: 0,
    dragVelocityX: 0,
    swayX: 0,
    swayVelocityX: 0,
    sway2X: 0,
    swayVelocity2X: 0,
    sway3X: 0,
    swayVelocity3X: 0,
    releaseVelocity: 0,
    idleTime: Math.random() * 10,
    primaryNodes: [],
    draggedIndex: 0,
    dragOffset: { x: 0, y: 0 },
  });

  const charmContainerRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [renderedCharms, setRenderedCharms] = useState<
    {
      x: number;
      y: number;
      angle: number;
      width: number;
      height: number;
      src: string;
      name: string;
      anchorXRatio: number;
      anchorYRatio: number;
      hasHook?: boolean;
      cordDrawn?: boolean;
    }[]
  >([]);
  const [isHovered, setIsHovered] = useState(false);
  const animationFrameRef = useRef<number | null>(null);

  // AudioService: Play attach sound when charm list changes
  const prevCharmIdsRef = useRef<string>('');
  useEffect(() => {
    const currentKey = (charmIds || [charmId || '']).join(',');
    if (prevCharmIdsRef.current && prevCharmIdsRef.current !== currentKey) {
      const last = resolvedCharmList[resolvedCharmList.length - 1];
      if (last) {
        sound.playAttach(getCharmSound(last.name || ''));
      }
    }
    prevCharmIdsRef.current = currentKey;
  }, [charmId, charmIds, resolvedCharmList]);

  // ── Animation & Physics Loop ──────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    LiveObjects.track('Canvas2DContext', ctx);
    if (containerRef.current) {
      LiveObjects.track('HangingCharmContainer', containerRef.current);
    }

    // When props like ropeLength or scale change, damp velocities to prevent slider impulse spikes
    const currentSim = simRef.current;
    currentSim.swayVelocityX *= 0.4;
    currentSim.swayVelocity2X *= 0.4;
    currentSim.swayVelocity3X *= 0.4;
    currentSim.swayX = Math.max(-10, Math.min(10, currentSim.swayX));
    currentSim.sway2X = Math.max(-8, Math.min(8, currentSim.sway2X));
    currentSim.sway3X = Math.max(-8, Math.min(8, currentSim.sway3X));

    let lastTime = performance.now();
    let isVisible = true;

    const obs = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
    });
    if (containerRef.current) obs.observe(containerRef.current);

    const loop = (currentTime: number) => {
      animationFrameRef.current = requestAnimationFrame(loop);
      if (!isVisible) {
        displayTimingRef.current.reset();
        return;
      }

      globalFrameAudit.beginFrame();

      // DisplayTiming: Advance by exact compositor display refreshes rather than jittery stopwatch time
      const displayDelta = displayTimingRef.current.advance(currentTime);
      const dt = Math.min(displayDelta ?? Math.min((currentTime - lastTime) / 1000, 0.033), 0.02);
      lastTime = currentTime;

      const container = containerRef.current;
      if (!container) return;
      const W = container.clientWidth || 220;
      const H = container.clientHeight || 360;
      const dpr = window.devicePixelRatio || 1;

      if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
        canvas.width  = W * dpr;
        canvas.height = H * dpr;
      }
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, W, H);

      const anchorX = W * (anchorXRatio ?? 0.5) + anchorXOffset;
      // Cord attaches flush to the monitor ceiling (y = 0)
      const anchorY = 0;

      const sim = simRef.current;
      const totalCharms = resolvedCharmList.length;

      // Adjust scale and cord lengths so multi-charm stacks fit neatly along one continuous cord line
      const stackScale = totalCharms === 1 ? 1.0 : totalCharms === 2 ? 0.84 : 0.70;
      const effectiveScale = scale * stackScale;

      // Equal segment lengths for all cord segments (top rope, cord 12, cord 23)
      // Dividing the rope into equal, generous segments matching Hangly's CharmStackLayout
      // (Hangly: node = Math.floor(segmentCount * index / charms))
      const segmentLen = totalCharms === 1
        ? Math.max(36, Math.round(ropeLength))
        : totalCharms === 2
        ? Math.max(34, Math.round(ropeLength * 0.70))
        : Math.max(32, Math.round(ropeLength * 0.58));

      // Primary rope length (window ceiling to Charm 1) drops charm down by verticalOffset seamlessly
      const effectivePrimaryRopeLen = segmentLen + Math.max(0, anchorYOffset);

      // Hardware metrics and offsets for all charms upfront:
      const isChained = ropeStyle === 'gold-chain' || ropeStyle === 'silver-chain';

      // Charm 1
      const c1 = resolvedCharmList[0];
      const h1 = c1.height * effectiveScale;
      const w1 = c1.width * effectiveScale;
      const anchorX1 = c1.anchorXRatio ?? 0.5;
      const anchorY1 = c1.anchorYRatio ?? 0.0;
      const exitX1 = c1.exitXRatio ?? 0.5;
      const exitY1 = c1.exitYRatio ?? 1.0;
      const hasHook1 = Boolean((c1.hasHook ?? charmHasHook(c1.name || '', c1.cordDrawn)) && !c1.cordDrawn);
      const placement1 = hasHook1 ? computeConnectorPlacement(w1, h1, isChained) : null;
      const ropeOffset1 = placement1 ? Math.abs(placement1.ropeEndY) : 0;

      // Charm 2
      let w2 = 0, h2 = 0, ropeOffset2 = 0, hasHook2 = false, placement2: ConnectorPlacement | null = null;
      let anchorX2 = 0.5, anchorY2 = 0.0, exitX2 = 0.5, exitY2 = 1.0;
      let c2: (typeof resolvedCharmList)[0] | undefined;
      if (totalCharms >= 2) {
        c2 = resolvedCharmList[1];
        w2 = c2.width * effectiveScale;
        h2 = c2.height * effectiveScale;
        anchorX2 = c2.anchorXRatio ?? 0.5;
        anchorY2 = c2.anchorYRatio ?? 0.0;
        exitX2 = c2.exitXRatio ?? 0.5;
        exitY2 = c2.exitYRatio ?? 1.0;
        hasHook2 = Boolean((c2.hasHook ?? charmHasHook(c2.name || '', c2.cordDrawn)) && !c2.cordDrawn);
        placement2 = hasHook2 ? computeConnectorPlacement(w2, h2, isChained) : null;
        ropeOffset2 = placement2 ? Math.abs(placement2.ropeEndY) : 0;
      }

      // Charm 3
      let w3 = 0, h3 = 0, ropeOffset3 = 0, hasHook3 = false, placement3: ConnectorPlacement | null = null;
      let anchorX3 = 0.5, anchorY3 = 0.0, exitX3 = 0.5, exitY3 = 1.0;
      let c3: (typeof resolvedCharmList)[0] | undefined;
      if (totalCharms >= 3) {
        c3 = resolvedCharmList[2];
        w3 = c3.width * effectiveScale;
        h3 = c3.height * effectiveScale;
        anchorX3 = c3.anchorXRatio ?? 0.5;
        anchorY3 = c3.anchorYRatio ?? 0.0;
        exitX3 = c3.exitXRatio ?? 0.5;
        exitY3 = c3.exitYRatio ?? 1.0;
        hasHook3 = Boolean((c3.hasHook ?? charmHasHook(c3.name || '', c3.cordDrawn)) && !c3.cordDrawn);
        placement3 = hasHook3 ? computeConnectorPlacement(w3, h3, isChained) : null;
        ropeOffset3 = placement3 ? Math.abs(placement3.ropeEndY) : 0;
      }

      // Connecting cord segment lengths between stacked charms:
      // Guaranteeing connectingGap is strictly (ropeOffset + visibleCord) so the visible connecting rope
      // is always equal to segmentLen (matching the primary top rope) and never folds or cuts!
      const visibleCordLen12 = segmentLen;
      const connectingGap12 = ropeOffset2 + visibleCordLen12;

      const visibleCordLen23 = segmentLen;
      const connectingGap23 = ropeOffset3 + visibleCordLen23;

      let attach1X = anchorX;
      let attach1Y = anchorY + effectivePrimaryRopeLen;
      let attach1Angle = sim.angle;

      if (sim.isDragging) {
        // ── 1. DRAGGING MODE: Hangly Spline with top edge hiding & multi-charm flexibility ──
        const targetX = sim.dragPos.x;
        // Allows taking upward right to the top edge (excess rope hides on top side edge!)
        const targetY = Math.max(0, sim.dragPos.y);

        const dx = targetX - anchorX;
        const dy = targetY - anchorY;
        const dist = Math.hypot(dx, dy) || 0.001;

        // Dynamic lateral snake sway driven by mouse horizontal drag velocity & natural curve for Rope 1:
        const naturalBowing = dx * 0.18;
        const targetSway = naturalBowing - sim.dragVelocityX * 0.06;
        sim.swayVelocityX += (targetSway - sim.swayX) * 14.0 * dt;
        sim.swayVelocityX *= Math.pow(0.86, dt * 60);
        sim.swayX += sim.swayVelocityX * dt;

        let endX = targetX;
        let endY = targetY;

        if (sim.draggedIndex === 1 && totalCharms >= 2) {
          // User is dragging Charm 2 directly: Charm 1 is pulled along the line from anchor to Charm 2
          const totalChain12 = effectivePrimaryRopeLen + connectingGap12 + h1 * 0.75;
          const ratio1 = Math.min(0.65, effectivePrimaryRopeLen / totalChain12);
          const pullDist = Math.hypot(dx, dy) || 0.001;
          const allowedDist = Math.min(pullDist * ratio1, effectivePrimaryRopeLen * (isElastic ? 1.4 : 1.05));
          endX = anchorX + (dx / pullDist) * allowedDist;
          endY = anchorY + (dy / pullDist) * allowedDist;
        } else if (sim.draggedIndex === 2 && totalCharms >= 3) {
          // User is dragging Charm 3 directly: Charm 1 and 2 distribute along pull vector
          const totalChain123 = effectivePrimaryRopeLen + connectingGap12 + connectingGap23 + h1 * 0.75 + h2 * 0.75;
          const ratio1 = Math.min(0.42, effectivePrimaryRopeLen / totalChain123);
          const pullDist = Math.hypot(dx, dy) || 0.001;
          const allowedDist = Math.min(pullDist * ratio1, effectivePrimaryRopeLen * (isElastic ? 1.4 : 1.05));
          endX = anchorX + (dx / pullDist) * allowedDist;
          endY = anchorY + (dy / pullDist) * allowedDist;
        } else {
          // User is dragging Charm 1 (or default)
          const maxDist = isElastic ? effectivePrimaryRopeLen * 1.65 : effectivePrimaryRopeLen * 1.15;
          if (dist > maxDist) {
            const excess = dist - maxDist;
            const allowed = maxDist + (isElastic ? excess * 0.35 : excess * 0.08);
            endX = anchorX + (dx / dist) * allowed;
            endY = anchorY + (dy / dist) * allowed;
          }
        }

        attach1X = endX;
        // Keep hardware neatly anchored at ceiling when dragged upward (rope hides into top edge)
        attach1Y = Math.max(ropeOffset1 + 4, endY);

        // Pull angle from anchor to charm
        const pullAngle = Math.atan2(attach1X - anchorX, Math.max(15, attach1Y - anchorY));
        attach1Angle = pullAngle;
        sim.angle = pullAngle;

        // Rope connection point: inside the top end cap
        const ropeEndX = attach1X - Math.sin(attach1Angle) * ropeOffset1;
        const ropeEndY = attach1Y - Math.cos(attach1Angle) * ropeOffset1;

        // Cubic Bezier curve matching Hangly HookConnector.Blend:
        // Leaves ceiling (anchorX, anchorY) with lateral snake sway,
        // and arrives at (ropeEndX, ropeEndY) along exact charm axis (dirX, dirY) with 0.00px gap
        const dirX = Math.sin(attach1Angle);
        const dirY = Math.cos(attach1Angle);
        const chordDist = Math.hypot(ropeEndX - anchorX, ropeEndY - anchorY);
        const handle = Math.max(4, chordDist * 0.38);

        const cp1X = anchorX + sim.swayX * 0.85;
        const cp1Y = anchorY + Math.max(6, handle);
        const cp2X = ropeEndX - dirX * handle;
        const cp2Y = ropeEndY - dirY * handle;

        const NUM_PTS = 22;
        const pts: { x: number; y: number }[] = [];
        for (let i = 0; i < NUM_PTS; i++) {
          const t = i / (NUM_PTS - 1);
          const u = 1 - t;
          const x = u * u * u * anchorX + 3 * u * u * t * cp1X + 3 * u * t * t * cp2X + t * t * t * ropeEndX;
          const y = u * u * u * anchorY + 3 * u * u * t * cp1Y + 3 * u * t * t * cp2Y + t * t * t * ropeEndY;
          pts.push({ x, y });
        }
        sim.primaryNodes = pts;

        // Multi-charm dynamic double/triple pendulum trailing lag during drag:
        // Compute Charm 1's bottom exit to accurately orient Charm 2 towards drag target
        const deltaX1Pre = (exitX1 - anchorX1) * w1;
        const deltaY1Pre = (exitY1 - anchorY1) * h1;
        const cos1Pre = Math.cos(attach1Angle);
        const sin1Pre = Math.sin(attach1Angle);
        const conn1XPre = attach1X + (sin1Pre * deltaY1Pre + cos1Pre * deltaX1Pre);
        const conn1YPre = attach1Y + (cos1Pre * deltaY1Pre - sin1Pre * deltaX1Pre);

        if (totalCharms >= 2) {
          if (sim.draggedIndex === 1 || sim.draggedIndex === 2) {
            const dragAngle2 = Math.atan2(targetX - conn1XPre, Math.max(10, targetY - conn1YPre));
            sim.angle2 = Math.max(-1.45, Math.min(1.45, dragAngle2));
            sim.angularVelocity2 = 0;
          } else {
            const targetAngle2 = attach1Angle * 0.90;
            sim.angle2 += (targetAngle2 - sim.angle2) * Math.min(1, 14.0 * dt);
            sim.angle2 = Math.max(-1.45, Math.min(1.45, sim.angle2));
          }

          // Gentle sway damping during drag
          sim.swayVelocity2X = 0;
          sim.sway2X *= Math.pow(0.85, dt * 60);
        }

        if (totalCharms >= 3) {
          if (sim.draggedIndex === 2) {
            // User is dragging Charm 3 directly: Charm 3 aligns toward target
            const deltaX2Pre = (exitX2 - anchorX2) * w2;
            const deltaY2Pre = (exitY2 - anchorY2) * h2;
            const cos2Pre = Math.cos(sim.angle2);
            const sin2Pre = Math.sin(sim.angle2);
            const attach2XPre = conn1XPre + Math.sin(sim.angle2) * connectingGap12;
            const attach2YPre = conn1YPre + Math.cos(sim.angle2) * connectingGap12;
            const conn2XPre = attach2XPre + (sin2Pre * deltaY2Pre + cos2Pre * deltaX2Pre);
            const conn2YPre = attach2YPre + (cos2Pre * deltaY2Pre - sin2Pre * deltaX2Pre);

            const dragAngle3 = Math.atan2(targetX - conn2XPre, Math.max(10, targetY - conn2YPre));
            sim.angle3 = Math.max(-1.45, Math.min(1.45, dragAngle3));
            sim.angularVelocity3 = 0;
          } else {
            const targetAngle3 = sim.angle2 * 0.90;
            sim.angle3 += (targetAngle3 - sim.angle3) * Math.min(1, 14.0 * dt);
            sim.angle3 = Math.max(-1.45, Math.min(1.45, sim.angle3));
          }

          sim.swayVelocity3X = 0;
          sim.sway3X *= Math.pow(0.85, dt * 60);
        }

      } else {
        // ── 2. FREE SWING MODE: Coupled multi-charm harmonic pendulum chain with whip dynamics ────
        const GRAVITY = 5.2;      // natural gravity
        const DAMPING = 0.985;    // energy dissipation
        const COUPLING = 16.0;    // smooth follower coupling keeping charms cascading vertically

        sim.idleTime += dt;

        let ambientAccel = 0;
        if (Math.abs(sim.angle) < 0.07 && Math.abs(sim.angularVelocity) < 0.07) {
          ambientAccel = Math.sin(sim.idleTime * 0.85) * 0.02;
        }

        // Charm 1 primary pendulum
        const diff12 = totalCharms >= 2 ? (sim.angle2 - sim.angle) : 0;
        const accel1 = -GRAVITY * Math.sin(sim.angle) + diff12 * COUPLING * 0.28 + ambientAccel;
        sim.angularVelocity = (sim.angularVelocity + accel1 * dt) * Math.pow(DAMPING, dt * 60);
        sim.angularVelocity = Math.max(-10, Math.min(10, sim.angularVelocity));
        sim.angle += sim.angularVelocity * dt;
        sim.angle = Math.max(-0.95, Math.min(0.95, sim.angle));

        const idealAttachX = anchorX + Math.sin(sim.angle) * effectivePrimaryRopeLen;
        const idealAttachY = anchorY + Math.cos(sim.angle) * effectivePrimaryRopeLen;

        // Dynamic whip flex during swing for Rope 1
        const targetSway = -sim.angularVelocity * 5.5;
        sim.swayVelocityX += (targetSway - sim.swayX) * 16.0 * dt;
        sim.swayVelocityX *= Math.pow(0.85, dt * 60);
        sim.swayVelocityX = Math.max(-80, Math.min(80, sim.swayVelocityX));
        sim.swayX += sim.swayVelocityX * dt;
        sim.swayX = Math.max(-14, Math.min(14, sim.swayX));

        attach1X = idealAttachX;
        attach1Y = idealAttachY;
        attach1Angle = sim.angle;

        const ropeEndX = attach1X - Math.sin(attach1Angle) * ropeOffset1;
        const ropeEndY = attach1Y - Math.cos(attach1Angle) * ropeOffset1;

        // Cubic Bezier curve matching Hangly HookConnector.Blend (exact tangency, 0.00px gap)
        const dirX = Math.sin(attach1Angle);
        const dirY = Math.cos(attach1Angle);
        const chordDist = Math.hypot(ropeEndX - anchorX, ropeEndY - anchorY);
        const handle = Math.max(4, chordDist * 0.38);

        const cp1X = anchorX + sim.swayX * 0.85;
        const cp1Y = anchorY + Math.max(6, handle);
        const cp2X = ropeEndX - dirX * handle;
        const cp2Y = ropeEndY - dirY * handle;

        const NUM_PTS = 22;
        const pts: { x: number; y: number }[] = [];
        for (let i = 0; i < NUM_PTS; i++) {
          const t = i / (NUM_PTS - 1);
          const u = 1 - t;
          const x = u * u * u * anchorX + 3 * u * u * t * cp1X + 3 * u * t * t * cp2X + t * t * t * ropeEndX;
          const y = u * u * u * anchorY + 3 * u * u * t * cp1Y + 3 * u * t * t * cp2Y + t * t * t * ropeEndY;
          pts.push({ x, y });
        }
        sim.primaryNodes = pts;

        // Charm 2 follower pendulum
        if (totalCharms >= 2) {
          const diff21 = sim.angle - sim.angle2;
          const diff23 = totalCharms >= 3 ? (sim.angle3 - sim.angle2) : 0;
          const accel2 = -GRAVITY * Math.sin(sim.angle2) + (diff21 + diff23 * 0.4) * COUPLING;
          sim.angularVelocity2 = (sim.angularVelocity2 + accel2 * dt) * Math.pow(0.965, dt * 60);
          sim.angularVelocity2 = Math.max(-10, Math.min(10, sim.angularVelocity2));
          sim.angle2 += sim.angularVelocity2 * dt;
          sim.angle2 = Math.max(-1.05, Math.min(1.05, sim.angle2));

          // Dynamic whip flex during swing for Cord 12 (flexes like 1st rope!)
          const targetSway2 = -(sim.angularVelocity2 - sim.angularVelocity) * 6.5 - sim.angularVelocity2 * 3.5;
          sim.swayVelocity2X += (targetSway2 - sim.sway2X) * 16.0 * dt;
          sim.swayVelocity2X *= Math.pow(0.85, dt * 60);
          sim.swayVelocity2X = Math.max(-60, Math.min(60, sim.swayVelocity2X));
          sim.sway2X += sim.swayVelocity2X * dt;
          sim.sway2X = Math.max(-10, Math.min(10, sim.sway2X));
        }

        // Charm 3 follower pendulum
        if (totalCharms >= 3) {
          const diff32 = sim.angle2 - sim.angle3;
          const accel3 = -GRAVITY * Math.sin(sim.angle3) + diff32 * COUPLING;
          sim.angularVelocity3 = (sim.angularVelocity3 + accel3 * dt) * Math.pow(0.96, dt * 60);
          sim.angularVelocity3 = Math.max(-10, Math.min(10, sim.angularVelocity3));
          sim.angle3 += sim.angularVelocity3 * dt;
          sim.angle3 = Math.max(-1.15, Math.min(1.15, sim.angle3));

          // Dynamic whip flex during swing for Cord 23 (flexes like 1st rope!)
          const targetSway3 = -(sim.angularVelocity3 - sim.angularVelocity2) * 7.0 - sim.angularVelocity3 * 3.5;
          sim.swayVelocity3X += (targetSway3 - sim.sway3X) * 16.0 * dt;
          sim.swayVelocity3X *= Math.pow(0.85, dt * 60);
          sim.swayVelocity3X = Math.max(-60, Math.min(60, sim.swayVelocity3X));
          sim.sway3X += sim.swayVelocity3X * dt;
          sim.sway3X = Math.max(-10, Math.min(10, sim.sway3X));
        }

        // SoundCollisions: Knock sounds between charms when relative movement exceeds CollisionThreshold (300 pt/s)
        if (totalCharms >= 2) {
          const relSpeed12 = Math.abs(sim.angularVelocity2 - sim.angularVelocity) * (effectivePrimaryRopeLen + connectingGap12);
          if (relSpeed12 > SoundPolicy.CollisionThreshold) {
            const s1 = getCharmSound(c1?.name || '');
            const s2 = getCharmSound(c2?.name || '');
            sound.playCollision(s1, s2, relSpeed12);
          }
        }
        if (totalCharms >= 3) {
          const relSpeed23 = Math.abs(sim.angularVelocity3 - sim.angularVelocity2) * (effectivePrimaryRopeLen + connectingGap23);
          if (relSpeed23 > SoundPolicy.CollisionThreshold) {
            const s2 = getCharmSound(c2?.name || '');
            const s3 = getCharmSound(c3?.name || '');
            sound.playCollision(s2, s3, relSpeed23);
          }
        }
      }

      globalFrameAudit.noteSub('step');

      // ── 3. DRAW TOP MAIN PHOTOGRAPHIC ROPE ────────────────────────────
      const effectiveRopeWidth = Math.max(2.5, ropeWidth ?? getDefaultRopeWidth(ropeStyle));
      drawPhotographicRope(ctx, sim.primaryNodes, ropeStyle, effectiveRopeWidth);

      // Charm 1 metrics
      const charmDisplays = [
        {
          x: attach1X,
          y: attach1Y,
          angle: attach1Angle,
          width: w1,
          height: h1,
          src: c1.src,
          name: c1.name || 'Charm 1',
          anchorXRatio: anchorX1,
          anchorYRatio: anchorY1,
          hasHook: hasHook1,
          cordDrawn: c1.cordDrawn,
        },
      ];

      // ── 4. MULTI-CHARM STACK: Connect Charm 2 below Charm 1 ──────────
      if (totalCharms >= 2 && c2) {
        // Exit point of Charm 1 relative to its anchor
        const deltaX1 = (exitX1 - anchorX1) * w1;
        const deltaY1 = (exitY1 - anchorY1) * h1;
        const cos1 = Math.cos(attach1Angle);
        const sin1 = Math.sin(attach1Angle);
        const conn1X = attach1X + (sin1 * deltaY1 + cos1 * deltaX1);
        const conn1Y = attach1Y + (cos1 * deltaY1 - sin1 * deltaX1);

        // Attachment point for Charm 2
        const attach2Angle = sim.angle2;
        const attach2X = conn1X + Math.sin(attach2Angle) * connectingGap12;
        const attach2Y = conn1Y + Math.cos(attach2Angle) * connectingGap12;

        const ropeAttach2X = attach2X - Math.sin(attach2Angle) * ropeOffset2;
        const ropeAttach2Y = attach2Y - Math.cos(attach2Angle) * ropeOffset2;

        // Draw connecting photographic rope between Charm 1 and Charm 2 (meeting jump ring top!)
        const cord12 = getCurvedConnectorPoints(
          conn1X,
          conn1Y,
          ropeAttach2X,
          ropeAttach2Y,
          attach1Angle,
          attach2Angle,
          sim.sway2X,
          22
        );
        drawPhotographicRope(
          ctx,
          cord12,
          ropeStyle,
          effectiveRopeWidth
        );

        charmDisplays.push({
          x: attach2X,
          y: attach2Y,
          angle: attach2Angle,
          width: w2,
          height: h2,
          src: c2.src,
          name: c2.name || 'Charm 2',
          anchorXRatio: anchorX2,
          anchorYRatio: anchorY2,
          hasHook: hasHook2,
          cordDrawn: c2.cordDrawn,
        });

        // ── 5. Connect Charm 3 below Charm 2 ──────────────────────────
        if (totalCharms >= 3 && c3) {
          const deltaX2 = (exitX2 - anchorX2) * w2;
          const deltaY2 = (exitY2 - anchorY2) * h2;
          const cos2 = Math.cos(attach2Angle);
          const sin2 = Math.sin(attach2Angle);
          const conn2X = attach2X + (sin2 * deltaY2 + cos2 * deltaX2);
          const conn2Y = attach2Y + (cos2 * deltaY2 - sin2 * deltaX2);

          const attach3Angle = sim.angle3;
          const attach3X = conn2X + Math.sin(attach3Angle) * connectingGap23;
          const attach3Y = conn2Y + Math.cos(attach3Angle) * connectingGap23;

          const ropeAttach3X = attach3X - Math.sin(attach3Angle) * ropeOffset3;
          const ropeAttach3Y = attach3Y - Math.cos(attach3Angle) * ropeOffset3;

          // Draw connecting photographic rope between Charm 2 and Charm 3 (meeting jump ring top!)
          const cord23 = getCurvedConnectorPoints(
            conn2X,
            conn2Y,
            ropeAttach3X,
            ropeAttach3Y,
            attach2Angle,
            attach3Angle,
            sim.sway3X,
            22
          );
          drawPhotographicRope(
            ctx,
            cord23,
            ropeStyle,
            effectiveRopeWidth
          );

          charmDisplays.push({
            x: attach3X,
            y: attach3Y,
            angle: attach3Angle,
            width: w3,
            height: h3,
            src: c3.src,
            name: c3.name || 'Charm 3',
            anchorXRatio: anchorX3,
            anchorYRatio: anchorY3,
            hasHook: hasHook3,
            cordDrawn: c3.cordDrawn,
          });
        }
      }

      globalFrameAudit.noteSub('rope');
      setRenderedCharms(charmDisplays);

      if (onCharmsRendered) {
        onCharmsRendered(charmDisplays);
      }

      // Direct synchronous DOM update in requestAnimationFrame to eliminate any React state lag
      charmDisplays.forEach((c, idx) => {
        const el = charmContainerRefs.current[idx];
        if (el) {
          const anchorXPct = (c.anchorXRatio ?? 0.5) * 100;
          const anchorYPct = (c.anchorYRatio ?? 0.0) * 100;
          el.style.left = `${c.x}px`;
          el.style.top = `${c.y}px`;
          el.style.transform = `translate(-${anchorXPct}%, -${anchorYPct}%) rotate(${-c.angle}rad)`;
        }
      });

      ctx.restore();
      globalFrameAudit.noteSub('draw');

      const isMoving = sim.isDragging || Math.abs(sim.angularVelocity) > 0.01;
      globalFrameAudit.endFrame(true, isMoving, dt);
    };

    animationFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      obs.disconnect();
      displayTimingRef.current.reset();
    };
  }, [ropeLength, ropeStyle, ropeWidth, anchorXOffset, anchorXRatio, anchorYOffset, resolvedCharmList, scale, isElastic, mouseInteraction]);

  const [isNearCharm, setIsNearCharm] = useState(false);
  const [isDraggingState, setIsDraggingState] = useState(false);

  // ── Standalone Bulletproof Release Drag ──────────────────────────────────
  const releaseDrag = React.useCallback(() => {
    const sim = simRef.current;
    if (!sim.isDragging) return;

    sim.isDragging = false;
    setIsDraggingState(false);
    const now = performance.now();
    if (now - sim.lastDragTime > 35) {
      sim.releaseVelocity = 0;
    }
    sim.angularVelocity = sim.releaseVelocity;
    sim.angularVelocity2 = sim.releaseVelocity * 1.15;
    sim.angularVelocity3 = sim.releaseVelocity * 1.30;
    displayTimingRef.current.reset();

    const throwSpeed = Math.hypot(
      sim.dragVelocityX,
      sim.releaseVelocity * (ropeLength || 160) * 2.5
    );
    const draggedCharm = resolvedCharmList[sim.draggedIndex] || resolvedCharmList[0];
    const charmSound = getCharmSound(draggedCharm?.name || '');

    if (throwSpeed > SoundPolicy.ThrowThreshold) {
      sound.playThrow(throwSpeed, charmSound);
    } else {
      sound.playSwoosh();
    }

    if (onNudge) onNudge();
  }, [onNudge, resolvedCharmList, ropeLength]);

  // Global pointer release listeners so drag ALWAYS ends when mouse is released
  useEffect(() => {
    const handleGlobalUp = () => {
      if (simRef.current.isDragging) {
        releaseDrag();
      }
    };

    window.addEventListener('pointerup', handleGlobalUp);
    window.addEventListener('mouseup', handleGlobalUp);
    window.addEventListener('pointercancel', handleGlobalUp);
    window.addEventListener('blur', handleGlobalUp);

    return () => {
      window.removeEventListener('pointerup', handleGlobalUp);
      window.removeEventListener('mouseup', handleGlobalUp);
      window.removeEventListener('pointercancel', handleGlobalUp);
      window.removeEventListener('blur', handleGlobalUp);
    };
  }, [releaseDrag]);

  // ── POINTER INTERACTION (Hand Drag on any charm) ──────────────────────────
  const handlePointerDown = (e: React.PointerEvent) => {
    if (!interactive) return;

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    // Check hit on ANY of the charms in the chain using full bounding geometry
    let clickedCharmIdx = -1;
    for (let idx = renderedCharms.length - 1; idx >= 0; idx--) {
      if (isPointInCharm(mx, my, renderedCharms[idx], 18)) {
        clickedCharmIdx = idx;
        break;
      }
    }

    if (clickedCharmIdx !== -1 || renderedCharms.length === 0) {
      e.stopPropagation();
      const sim = simRef.current;
      sim.isDragging = true;
      setIsDraggingState(true);
      sim.draggedIndex = clickedCharmIdx >= 0 ? clickedCharmIdx : 0;
      const clicked = renderedCharms[sim.draggedIndex];
      sim.dragOffset = clicked ? { x: mx - clicked.x, y: my - clicked.y } : { x: 0, y: 0 };
      const startX = mx - sim.dragOffset.x;
      const startY = my - sim.dragOffset.y;
      sim.dragPos = { x: startX, y: startY };
      sim.lastDragPos = { x: startX, y: startY };
      sim.lastDragTime = performance.now();
      sim.angularVelocity = 0;
      sim.angularVelocity2 = 0;
      sim.angularVelocity3 = 0;
      sim.releaseVelocity = 0;
      displayTimingRef.current.reset();

      try {
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      sound.playClick();
    } else if (renderedCharms.length > 0 && Math.abs(mx - renderedCharms[0].x) < 60 && my > 0 && my < renderedCharms[0].y + 80) {
      // Friendly tap-anywhere-on-rope/charm impulse for mobile touch
      const sim = simRef.current;
      const dir = mx >= renderedCharms[0].x ? -1 : 1;
      sim.angularVelocity += dir * 2.4;
      sim.angularVelocity2 += dir * 1.4;
      sound.playClick();
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const sim = simRef.current;
    if (!sim.isDragging) {
      if (interactive) {
        const rect = containerRef.current?.getBoundingClientRect();
        if (rect) {
          const mx = e.clientX - rect.left;
          const my = e.clientY - rect.top;
          let near = false;
          for (const c of renderedCharms) {
            if (isPointInCharm(mx, my, c, 18)) {
              near = true;
              break;
            }
          }
          if (near !== isNearCharm) setIsNearCharm(near);

          // Reactive drift: gently nudge charm away when pointer passes close by
          if (mouseInteraction === 'reactive' && !near && renderedCharms.length > 0) {
            const first = renderedCharms[0];
            const dist = Math.hypot(mx - first.x, my - first.y);
            if (dist < 130 * scale && dist > 15) {
              const pushDir = (first.x - mx) > 0 ? 1 : -1;
              const pushForce = Math.min(0.25, (130 * scale - dist) / (130 * scale)) * 0.03 * pushDir;
              sim.angularVelocity = Math.max(-1.2, Math.min(1.2, sim.angularVelocity + pushForce));
            }
          }
        }
      }
      return;
    }

    // Safety: If mouse button was released outside, stop dragging immediately
    if (e.buttons === 0) {
      releaseDrag();
      return;
    }

    e.stopPropagation();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const rawMx = e.clientX - rect.left;
    const rawMy = e.clientY - rect.top;
    const mx = rawMx - (sim.dragOffset?.x || 0);
    const my = rawMy - (sim.dragOffset?.y || 0);
    const now = performance.now();
    const dt = (now - sim.lastDragTime) / 1000;

    if (dt > 0.008) {
      const vx = (mx - sim.lastDragPos.x) / dt;
      sim.dragVelocityX = vx;

      const anchorX = (rect.width || 220) * (anchorXRatio ?? 0.5) + anchorXOffset;
      const anchorY = 0;
      const prevAngle = Math.atan2(sim.lastDragPos.x - anchorX, Math.max(15, sim.lastDragPos.y - anchorY));
      const currAngle = Math.atan2(mx - anchorX, Math.max(15, my - anchorY));
      const rawOmega = (currAngle - prevAngle) / dt;
      sim.releaseVelocity = Math.max(-1.8, Math.min(1.8, rawOmega * 0.75));

      sim.lastDragPos = { x: mx, y: my };
      sim.lastDragTime = now;
    }

    sim.dragPos = { x: mx, y: my };
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    releaseDrag();
  };

  const cursorClass = isDraggingState
    ? 'cursor-grabbing touch-none'
    : isNearCharm
    ? 'cursor-grab'
    : 'cursor-default';

  return (
    <div
      ref={containerRef}
      className={`w-full h-full relative select-none ${cursorClass} ${className}`}
      style={{ overflow: 'visible', touchAction: interactive ? 'none' : 'auto' }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setIsNearCharm(false);
      }}
    >
      {/* 1. Canvas for Photographic Rope & Cord Segments */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none z-10"
        style={{ width: '100%', height: '100%', overflow: 'visible', display: 'block' }}
      />

      {/* 2. Render each charm in the linked chain */}
      {renderedCharms.map((c, idx) => {
        const anchorXPct = (c.anchorXRatio ?? 0.5) * 100;
        const anchorYPct = (c.anchorYRatio ?? 0.0) * 100;
        const hasHook = Boolean(c.hasHook && !c.cordDrawn);
        const finish = getFinishForRopeStyle(ropeStyle);
        const isChained = ropeStyle === 'gold-chain' || ropeStyle === 'silver-chain';
        const placement = hasHook
          ? computeConnectorPlacement(c.width, c.height, isChained)
          : null;

        const anchorX = c.width * (c.anchorXRatio ?? 0.5);
        const anchorY = c.height * (c.anchorYRatio ?? 0.0);
        const clockFace = clockFaceFor(c.name) || clockFaceFor(c.src);

        return (
          <div
            key={`${c.name}-${idx}`}
            ref={(el) => {
              charmContainerRefs.current[idx] = el;
            }}
            className="absolute z-20 pointer-events-none"
            style={{
              left: `${c.x}px`,
              top: `${c.y}px`,
              transform: `translate(-${anchorXPct}%, -${anchorYPct}%) rotate(${-c.angle}rad)`,
              transformOrigin: `${anchorXPct}% ${anchorYPct}%`,
              width: `${c.width}px`,
              height: `${c.height}px`,
              willChange: 'transform',
            }}
          >
            {/* 2a. The Charm Artwork */}
            <img
              src={getAssetUrl(c.src)}
              alt={c.name}
              onError={(e) => {
                const img = e.currentTarget;
                if (!img.dataset.hasRetried) {
                  img.dataset.hasRetried = 'true';
                  const fallbackCustom = ALL_CHARMS_CATALOG.find(
                    (item) => (item.category === 'Your Own Charms' || item.tags?.includes('custom') || item.id.startsWith('custom-')) && item.icon && item.icon.startsWith('data:')
                  );
                  if (fallbackCustom && fallbackCustom.icon) {
                    img.src = fallbackCustom.icon;
                  } else {
                    img.src = getAssetUrl('/charms/Spider-Man Swinging.svg');
                  }
                }
              }}
              className="w-full h-full pointer-events-none drop-shadow-[0_15px_30px_rgba(0,0,0,0.92)] relative z-10"
              style={{ objectFit: 'contain' }}
              draggable={false}
            />

            {/* Live hands for clock charms */}
            {clockFace && <ClockHandsOverlay face={clockFace} />}

            {/* 2b. Solid Complete Golden Jump Ring (Intact, uncut, full oval loop through charm loop) */}
            {hasHook && placement && (
              <img
                src={getAssetUrl(`/connectors/ring-${finish}.png`)}
                alt=""
                className="absolute pointer-events-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]"
                style={{
                  left: `${anchorX + placement.ringX}px`,
                  top: `${anchorY + placement.ringY}px`,
                  width: `${placement.ringWidth}px`,
                  height: `${placement.ringHeight}px`,
                  zIndex: 20,
                }}
                draggable={false}
              />
            )}

            {/* 2c. Cylindrical Metal End Cap (Sits above the ring, covers the rope cut end completely) */}
            {hasHook && placement && placement.hasCap && (
              <img
                src={getAssetUrl(`/connectors/cap-${finish}.png`)}
                alt=""
                className="absolute pointer-events-none drop-shadow-[0_2px_5px_rgba(0,0,0,0.6)]"
                style={{
                  left: `${anchorX + placement.capX}px`,
                  top: `${anchorY + placement.capY}px`,
                  width: `${placement.capWidth}px`,
                  height: `${placement.capHeight}px`,
                  zIndex: 25,
                }}
                draggable={false}
              />
            )}
          </div>
        );
      })}

      {/* 3. Drag Instruction Badge on hover */}
      {interactive && isHovered && !simRef.current.isDragging && (
        <div className="absolute top-4 right-3 text-[9px] uppercase tracking-wider bg-black/75 border border-orange-500/40 text-orange-400 px-2 py-0.5 rounded-full pointer-events-none animate-pulse z-30">
          Drag charm
        </div>
      )}
    </div>
  );
};
