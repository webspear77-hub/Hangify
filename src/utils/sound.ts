//
//  sound.ts
//  OrbitKeeps (Exports AudioService matching Hangly's architecture)
//

import { AudioService, audioService, CharmSound, getCharmSound, SoundPolicy, SoundSynthesizer } from './audioService';

export { AudioService, audioService, getCharmSound, SoundPolicy, SoundSynthesizer };
export type { CharmSound };

// Backwards-compatible singleton reference for all UI components
export const sound = audioService;
