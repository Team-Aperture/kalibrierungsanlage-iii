/**
 * Dialogue shorthands for chapter 1. GUN1-BANDE's heads are always labelled by side
 * (links = brass ring, rechts = beak notch); V-TGM speaks English with a German
 * subtitle on every line.
 */

import type { Line } from '../../ui/dialogue';

export const L = (text: string, mood?: string): Line => ({ who: 'gun', side: 'links', text, mood: mood ?? 'links' });
export const R = (text: string, mood?: string): Line => ({ who: 'gun', side: 'rechts', text, mood: mood ?? 'rechts' });
export const BEIDE = (text: string, mood?: string): Line => ({ who: 'gun', side: 'beide', text, mood: mood ?? 'beide' });
export const RM = (text: string, mood?: string): Line => ({ who: 'r3mi', text, mood });
export const VT = (text: string, sub: string, mood?: string): Line => ({ who: 'vtgm', text, sub, mood });
export const ZO = (text: string, mood?: string): Line => ({ who: 'zottl', text, mood });
export const ME = (text: string): Line => ({ who: 'player', text });
export const N = (text: string): Line => ({ style: 'narration', text });
export const SYS = (text: string, speaker = 'ANLAGE'): Line => ({ style: 'terminal', speaker, text });
export const BRAD = (text: string): Line => ({ who: 'brad', text });
