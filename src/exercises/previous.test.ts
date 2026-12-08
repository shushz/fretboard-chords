/**
 * Guided practice and reviews mix modes. Each generator avoids repeating "the previous
 * question", which must be one of its own: Practice keeps one per mode (`previousOf`).
 * A question of another mode used to crash Find the chord (an empty screen).
 */
import { describe, expect, it } from 'vitest';
import { DEFAULT_PREFERENCES as p } from '../prefs/model';
import { parseKeyName } from '../theory/keys';
import { defaultConfig, voicingOptions } from './config';
import type { ModeId } from '../progress/types';
import { generateFindQuestion } from './find/logic';
import { generateNameChordQuestion } from './namechord/logic';
import { generateProgressionQuestion } from './progression/logic';
import { generateShapeQuestion } from './shape/logic';
import { generateSwitchQuestion } from './switch/logic';
import { generateTonesQuestion } from './tones/logic';
import { generateTonicQuestion } from './tonic/logic';
import { previousOf } from './previous';
import { numeralOptions, symbolOptions } from '../prefs/model';

const C = parseKeyName('C')!;
const base = () => ({ harmony: p.harmony, voicing: voicingOptions(p), rand: Math.random });
const GEN: Record<ModeId, (previous?: unknown) => unknown> = {
  find: (previous) => generateFindQuestion(defaultConfig('find', C, p), { ...base(), previous }),
  fromTonic: (previous) =>
    generateTonicQuestion(defaultConfig('fromTonic', C, p), { ...base(), previous }),
  nextShape: (previous) =>
    generateShapeQuestion(defaultConfig('nextShape', C, p), { ...base(), previous }),
  nameTones: (previous) =>
    generateTonesQuestion(defaultConfig('nameTones', C, p), { ...base(), previous }),
  qualitySwitch: (previous) =>
    generateSwitchQuestion(defaultConfig('qualitySwitch', C, p), {
      ...base(),
      previous,
      extensions: { minDim: false, majAug: false, dom7: false },
    }),
  nameChord: (previous) =>
    generateNameChordQuestion(defaultConfig('nameChord', C, p), {
      ...base(),
      symbol: symbolOptions(p),
      numeral: numeralOptions(p),
      previous,
    }),
  progression: (previous) =>
    generateProgressionQuestion(defaultConfig('progression', C, p), { ...base(), previous }),
};

describe('previous question per mode', () => {
  it('each mode keeps its own slot', () => {
    const slots = new Map<string, { current: unknown }>();
    previousOf(slots, 'find').current = 'a find question';
    expect(previousOf(slots, 'progression').current).toBeNull();
    expect(previousOf(slots, 'find').current).toBe('a find question');
  });
  it('every generator accepts its own previous question', () => {
    for (const gen of Object.values(GEN)) {
      const q = gen();
      expect(q).not.toBeNull();
      expect(() => gen(q)).not.toThrow();
    }
  });
});
