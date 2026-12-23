/** What everybody has to say in Kapitel 4. Still being written. */

import type { Stage, Topic } from '../../game/k1/talk';
import type { Wer4 } from '../../game/k4/posten';
import type { GameState } from '../../state/gameState';

export const stage4 = (_s: GameState, wer: Wer4): Stage => ({ id: `k4.${wer}`, scenes: [], repeats: [] });
export const topics4 = (_s: GameState, _wer: Wer4): Topic[] => [];
