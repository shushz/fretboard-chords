import { describe, expect, it } from 'vitest';
import { DEFAULT_PREFERENCES } from '../../prefs/model';
import { parseKeyName } from '../../theory/keys';
import { defaultConfig, voicingOptions } from '../config';
import {
  anchorFrets,
  applyTap,
  gradeFind,
  generateFindQuestion,
  isComplete,
  requiredStrings,
} from './logic';
import { inReach } from '../../fretboard/anchors';
import { windowIncluding } from '../../fretboard/regions';
import { chooseVisibleRange } from '../../ui/fretboardGeometry';
import { selectableKeys } from '../../theory/keys';
import type { StringNum } from '../../fretboard/tuning';

const p = DEFAULT_PREFERENCES;
const fsm = parseKeyName('F#m')!;
function seeded(seed = 7) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}
const opts = (rand = seeded()) => ({ harmony: p.harmony, voicing: voicingOptions(p), rand });

describe('find the chord', () => {
  it('generates questions within the configured degrees and sets, with valid voicings', () => {
    const cfg = defaultConfig('find', fsm, p);
    const rand = seeded();
    for (let i = 0; i < 50; i++) {
      const q = generateFindQuestion(cfg, opts(rand))!;
      expect(cfg.degrees).toContain(q.chord.degree);
      expect(cfg.stringSets).toContain(q.region.stringSet);
      expect(q.valid.length).toBeGreaterThan(0);
      expect(q.anchorString).toBeNull();
    }
  });
  it('avoids repeating the previous degree+set', () => {
    const cfg = defaultConfig('find', fsm, p);
    const rand = seeded(3);
    let prev = generateFindQuestion(cfg, opts(rand));
    for (let i = 0; i < 30; i++) {
      const q = generateFindQuestion(cfg, { ...opts(rand), previous: prev })!;
      expect(
        q.chord.degree === prev!.chord.degree && q.region.stringSet === prev!.region.stringSet,
      ).toBe(false);
      prev = q;
    }
  });
  it('grades the SPEC example F#m on 1–3, any tap order', () => {
    const cfg = {
      ...defaultConfig('find', fsm, p),
      degrees: [0 as const],
      stringSets: ['1-3' as const],
    };
    const q = generateFindQuestion(cfg, opts())!;
    let taps: ReadonlyMap<StringNum, number> = new Map();
    taps = applyTap(q, taps, 1, 5);
    taps = applyTap(q, taps, 3, 6);
    expect(isComplete(q, taps)).toBe(false);
    taps = applyTap(q, taps, 4, 7); // ignored: not in set
    expect(taps.has(4)).toBe(false);
    taps = applyTap(q, taps, 2, 7);
    expect(isComplete(q, taps)).toBe(true);
    const g = gradeFind(q, taps, 15, 4);
    expect(g.correct).toBe(true);
    expect(g.matched?.inversion).toBe('second');
    const wrong = gradeFind(q, applyTap(q, taps, 2, 6), 15, 4);
    expect(wrong.correct).toBe(false);
    expect(wrong.wrong).toHaveLength(3);
    // tapping again removes
    expect(applyTap(q, taps, 2, 7).has(2)).toBe(false);
  });
  it('anchored variant requires the root on string 6/5 within window ± 2', () => {
    const cfg = {
      ...defaultConfig('find', fsm, p),
      degrees: [0 as const],
      stringSets: ['2-4' as const],
      tapRoot: true,
      anchorStrings: [5 as const],
    };
    const q = generateFindQuestion(cfg, opts())!;
    expect(q.anchorString).toBe(5);
    expect(requiredStrings(q)).toEqual([2, 3, 4, 5]);
    // F#m on 2–4 in frets 5–9: strings 4:7 (A), 3:6 (C#), 2:7 (F#)
    let taps: ReadonlyMap<StringNum, number> = new Map([
      [4, 7],
      [3, 6],
      [2, 7],
    ]);
    expect(isComplete(q, taps)).toBe(false);
    taps = applyTap(q, taps, 5, 9); // F# on string 5
    const g = gradeFind(q, taps, 15, 4);
    expect(g.anchorOk).toBe(true);
    expect(g.correct).toBe(true);
    const bad = gradeFind(q, applyTap(q, taps, 5, 7), 15, 4);
    expect(bad.anchorOk).toBe(false);
    expect(bad.correct).toBe(false);
  });
  it('no anchor possible on 4–6 → skipped when required', () => {
    const cfg = {
      ...defaultConfig('find', fsm, p),
      stringSets: ['4-6' as const],
      tapRoot: true,
    };
    expect(generateFindQuestion(cfg, opts())).toBeNull();
  });
});

describe('the root on 6/5 must be in reach of the shape', () => {
  const C = parseKeyName('C')!;
  // ii = Dm, frets 12–16 on 2–4: the shape at 4:15 (F), 3:14 (A), 2:15 (D); the D on
  // string 6 at 10 is within the window ± 2 but 6 frets from the shape's far end.
  const cfg = (anchorStrings: (5 | 6)[]) => ({
    ...defaultConfig('find', C, p),
    degrees: [1 as const],
    stringSets: ['2-4' as const],
    window: { start: 12, width: 5 },
    tapRoot: true,
    anchorStrings,
  });
  it('a root too far from every shape is never asked', () => {
    for (let seed = 1; seed < 30; seed++) {
      const q = generateFindQuestion(cfg([6]), opts(seeded(seed)));
      expect(q).toBeNull();
    }
  });
  it('inReach: fretted notes within maxSpan; open strings are free', () => {
    const v = generateFindQuestion({ ...cfg([5]), tapRoot: false }, opts())!.valid.find((x) =>
      x.notes.some((n) => n.string === 4 && n.fret === 15),
    )!;
    expect(inReach(v, 10, 4)).toBe(false);
    expect(inReach(v, 12, 4)).toBe(true);
    expect(inReach(v, 0, 4)).toBe(true);
  });
  it('grading: the reported case (shape at 14–15, root at 10 on string 6) is wrong', () => {
    const plain = generateFindQuestion({ ...cfg([6]), tapRoot: false }, opts())!;
    const v = plain.valid.find((x) => x.notes.some((n) => n.string === 4 && n.fret === 15))!;
    const q = { ...plain, valid: [v], anchorString: 6 as const };
    const taps = new Map<StringNum, number>([
      ...v.notes.map((n) => [n.string, n.fret] as const),
      [6, 10],
    ]);
    expect(gradeFind(q, taps, 15, 4).anchorOk).toBe(false);
  });
  it('every shape of an anchored question can take a root in reach', () => {
    for (let seed = 1; seed < 40; seed++) {
      const q = generateFindQuestion(
        { ...cfg([5, 6]), window: { start: 1 + (seed % 10), width: 5 } },
        opts(seeded(seed)),
      );
      if (!q) continue;
      for (const v of q.valid) {
        const roots = anchorFrets({ ...q, valid: [v] }, q.anchorString!, 15, 4);
        expect(roots.length).toBeGreaterThan(0);
        const taps = new Map<StringNum, number>([
          ...v.notes.map((n) => [n.string, n.fret] as const),
          [q.anchorString!, roots[0]],
        ]);
        expect(gradeFind(q, taps, 15, 4).correct).toBe(true);
      }
    }
  });
});

describe('the roots on 6/5 that count are always on screen', () => {
  // Reported: IV of A (D) on 2–4 with the root on 6, the board showing frets 3–9; the only
  // D on string 6 is at 10 (window 4–8 + 2).
  it('A · IV, strings 2–4, frets 4–8: the board shows fret 10', () => {
    const q = generateFindQuestion(
      {
        ...defaultConfig('find', parseKeyName('A')!, p),
        degrees: [3 as const],
        stringSets: ['2-4' as const],
        window: { start: 4, width: 5 },
        tapRoot: true,
        anchorStrings: [6 as const],
      },
      opts(),
    )!;
    expect(q.anchorString).toBe(6);
    const roots = anchorFrets(q, 6, 15, 4);
    expect(roots).toEqual([10]);
    expect(chooseVisibleRange(q.region.window, 15, 388).to).toBeLessThan(10); // the old view
    const r = chooseVisibleRange(windowIncluding(q.region.window, roots), 15, 388);
    expect(r.from <= 10 && r.to >= 10).toBe(true);
  });
  it('in every key and window, at phone width', () => {
    for (const k of selectableKeys(p.spelling))
      for (let start = 0; start <= 11; start++) {
        const q = generateFindQuestion(
          {
            ...defaultConfig('find', k, p),
            window: { start, width: 5 },
            tapRoot: true,
          },
          opts(),
        );
        if (!q?.anchorString) continue;
        const roots = anchorFrets(q, q.anchorString, 15, 4);
        const r = chooseVisibleRange(windowIncluding(q.region.window, roots), 15, 388);
        for (const f of roots) expect(f >= r.from && f <= r.to, `${k.tonic} ${start}`).toBe(true);
      }
  });
});
