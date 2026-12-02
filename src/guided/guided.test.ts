import { describe, expect, it } from 'vitest';
import { DEFAULT_PREFERENCES } from '../prefs/model';
import { itemKey, type Item } from '../progress/types';
import type { LogEntry } from '../progress/log';
import { recordedItems } from '../exercises/review';
import { CURRICULUM, type Target, targetId } from './curriculum';
import { guidedConfig, keysFor, targetWeight } from './config';
import {
  EMPTY_GUIDED,
  advance,
  currentIndex,
  learnedTargets,
  matchesTarget,
  retention,
  sanitizeGuided,
  skipStep,
  solidMs,
  stepProgress,
  targetState,
} from './progress';
import { NEW_FIRST, WARMUP, chooseTarget, needsWarmup, newShare, sessionKinds } from './plan';

const P = DEFAULT_PREFERENCES;

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/** A log entry for an item matching `t` in key `key`. */
function answer(t: Target, ok: boolean, at: number, ms = 2000, key = 'E'): LogEntry {
  const item: Item = {
    mode: t.mode,
    key: t.keyMode === 'minor' ? `${key}m` : key,
    degree: t.degree,
    quality: 'maj',
    stringSet: t.stringSet,
    inversion: t.inversion ?? 'root',
    anchor: null,
    variant: t.mode === 'nameTones' ? 'label' : undefined,
  };
  return { t: at, k: itemKey(item), ok: ok ? 1 : 0, ms };
}

describe('the path', () => {
  it('has unique steps and targets, starting from the tonic on strings 2–4', () => {
    const ids = CURRICULUM.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of CURRICULUM) {
      expect(s.targets.length).toBeGreaterThan(0);
      expect(new Set(s.targets.map(targetId)).size).toBe(s.targets.length);
    }
    expect(CURRICULUM[0].targets.every((t) => t.mode === 'fromTonic')).toBe(true);
    expect(CURRICULUM[0].targets[0]).toMatchObject({ stringSet: '2-4', inversion: 'root' });
    // From the tonic comes before Find the chord on every string set
    for (const set of ['2-4', '1-3', '3-5']) {
      const first = (m: string) =>
        CURRICULUM.findIndex((s) => s.targets.some((t) => t.mode === m && t.stringSet === set));
      expect(first('fromTonic')).toBeLessThan(first('nameTones'));
      expect(first('nameTones')).toBeLessThan(first('find'));
    }
  });

  it('every target can be asked, in random keys, and its answer counts for it', () => {
    const misses: string[] = [];
    for (const step of CURRICULUM)
      for (const t of step.targets)
        for (let seed = 1; seed <= 6; seed++) {
          const rand = seeded(seed * 31 + t.degree);
          const cfg = guidedConfig(t, P, rand);
          const got = recordedItems(cfg, P, rand, targetWeight(t));
          if (!got?.some((i) => matchesTarget(t, i))) misses.push(`${step.id} ${targetId(t)}`);
        }
    expect(misses).toEqual([]);
  });

  it('asks in many keys', () => {
    const t = CURRICULUM[0].targets[0];
    const keys = new Set<string>();
    const rand = seeded(9);
    for (let i = 0; i < 60; i++) keys.add(guidedConfig(t, P, rand).key.tonic.letter);
    expect(keys.size).toBeGreaterThan(4);
    expect(keysFor(t, P).every((k) => k.mode === 'major')).toBe(true);
  });
});

describe('progress', () => {
  const t = CURRICULUM[0].targets[0];
  it('a target is solid at 4 of the last 5 right, in any keys, and not slow', () => {
    const keys = ['C', 'G', 'D', 'A', 'E'];
    const good = keys.map((k, i) => answer(t, i !== 2, i, 2000, k));
    expect(targetState(good, t).solid).toBe(true);
    expect(targetState(good.slice(1), t).solid).toBe(false); // only 4 answers
    const slow = keys.map((k, i) => answer(t, true, i, 9000, k));
    expect(targetState(slow, t).solid).toBe(false);
    const shaky = keys.map((k, i) => answer(t, i % 2 === 0, i, 2000, k));
    expect(targetState(shaky, t).solid).toBe(false);
  });

  it('passes the step when all its targets are solid, and stays passed', () => {
    const step = CURRICULUM[0];
    const log = step.targets.flatMap((x, j) =>
      [0, 1, 2, 3, 4].map((i) => answer(x, true, 100 * j + i)),
    );
    expect(stepProgress(log, EMPTY_GUIDED, 0).solid).toBe(step.targets.length);
    const { state, passed } = advance(log, EMPTY_GUIDED, 1000);
    expect(passed.map((s) => s.id)).toEqual([step.id]);
    expect(currentIndex(state)).toBe(1);
    // forgetting later doesn't take the step back
    const later = [...log, ...[0, 1, 2, 3, 4].map((i) => answer(step.targets[0], false, 2000 + i))];
    expect(advance(later, state, 3000).state).toEqual(state);
    expect(learnedTargets(state).map(targetId)).toEqual(step.targets.map(targetId));
  });

  it('a step without hints counts only answers given since it opened', () => {
    const i = CURRICULUM.findIndex((s) => s.fresh);
    const step = CURRICULUM[i];
    const passed = Object.fromEntries(CURRICULUM.slice(0, i).map((s) => [s.id, 5000]));
    const s = { passed };
    const old = step.targets.flatMap((x) => [0, 1, 2, 3, 4].map((k) => answer(x, true, 10 + k)));
    expect(stepProgress(old, s, i).solid).toBe(0);
    const fresh = step.targets.flatMap((x) =>
      [0, 1, 2, 3, 4].map((k) => answer(x, true, 6000 + k)),
    );
    expect(stepProgress([...old, ...fresh], s, i).solid).toBe(step.targets.length);
  });

  it('"still solid" is the share right among recent answers to learned things', () => {
    const step = CURRICULUM[0];
    const s = { passed: { [step.id]: 1 } };
    expect(retention([], s)).toBeNull();
    const log = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => answer(step.targets[i % 2], i < 6, i));
    expect(retention(log, s)).toBeCloseTo(6 / 8);
    expect(retention(log, EMPTY_GUIDED)).toBeNull();
  });
});

describe('sessions', () => {
  it('mix: about 60 / 25 / 15, new material first, then spread out', () => {
    const k = sessionKinds(20, 0.6);
    expect(k).toHaveLength(20);
    expect(k.filter((x) => x === 'new')).toHaveLength(12);
    expect(k.filter((x) => x === 'review')).toHaveLength(5);
    expect(k.filter((x) => x === 'check')).toHaveLength(3);
    expect(k.slice(0, NEW_FIRST).every((x) => x === 'new')).toBe(true);
    // no long runs of old material after the start
    const tail = k.slice(NEW_FIRST).join(',');
    expect(tail).not.toMatch(/review,review,review/);
    expect(sessionKinds(20, 1).every((x) => x === 'new')).toBe(true);
  });

  it('all new at first; less new when old material is shaky; none when the path is done', () => {
    expect(newShare([], EMPTY_GUIDED)).toBe(1);
    const step = CURRICULUM[0];
    const s = { passed: { [step.id]: 1 } };
    const good = [0, 1, 2, 3, 4, 5].map((i) => answer(step.targets[i % 2], true, i));
    expect(newShare(good, s)).toBe(0.6);
    const bad = [0, 1, 2, 3, 4, 5].map((i) => answer(step.targets[i % 2], i < 2, i));
    expect(newShare(bad, s)).toBe(0.4);
    const done = { passed: Object.fromEntries(CURRICULUM.map((x) => [x.id, 1])) };
    expect(newShare([], done)).toBe(0);
  });

  it('picks new targets from the current step, old ones from passed steps; repeats are rare', () => {
    const step = CURRICULUM[0];
    const s = { passed: { [step.id]: 1 } };
    const rand = seeded(4);
    const cur = new Set(CURRICULUM[1].targets.map(targetId));
    const old = new Set(step.targets.map(targetId));
    let prev: string | undefined;
    let repeats = 0;
    for (let i = 0; i < 200; i++) {
      const n = chooseTarget('new', [], s, 0, rand, prev)!;
      expect(cur.has(targetId(n.target))).toBe(true);
      if (targetId(n.target) === prev) repeats++;
      prev = targetId(n.target);
      const r = chooseTarget(i % 2 ? 'review' : 'check', [], s, 0, rand)!;
      expect(old.has(targetId(r.target))).toBe(true);
    }
    // two targets: about 1 in 5 repeats (not 1 in 2, and not never)
    expect(repeats).toBeGreaterThan(10);
    expect(repeats).toBeLessThan(70);
    // nothing learned yet: review falls back to new
    expect(chooseTarget('review', [], EMPTY_GUIDED, 0, rand)!.kind).toBe('new');
  });

  it('reviews prefer question types that are due', () => {
    const step = CURRICULUM[0];
    const s = { passed: { [step.id]: 1 } };
    const dueOne = targetId(step.targets[1]);
    const rand = seeded(8);
    let hits = 0;
    for (let i = 0; i < 100; i++) {
      const r = chooseTarget(
        'review',
        [],
        s,
        0,
        rand,
        undefined,
        CURRICULUM,
        (t) => targetId(t) === dueOne,
      )!;
      if (targetId(r.target) === dueOne) hits++;
    }
    expect(hits).toBeGreaterThan(70);
  });

  it('a question type (any key) counts for its target', () => {
    const t = CURRICULUM[0].targets[0];
    const fam: Item = {
      mode: 'fromTonic',
      key: '@major',
      degree: t.degree,
      quality: 'maj',
      stringSet: t.stringSet,
      inversion: 'root',
      anchor: null,
    };
    expect(matchesTarget(t, fam)).toBe(true);
    expect(matchesTarget(t, { ...fam, key: '@minor' })).toBe(false);
  });
});

describe('the full path', () => {
  it('covers every mode, string set and chord type', () => {
    const all = CURRICULUM.flatMap((s) => s.targets);
    const modes = new Set(all.map((t) => t.mode));
    expect([...modes].sort()).toEqual(
      [
        'find',
        'fromTonic',
        'nameChord',
        'nameTones',
        'nextShape',
        'progression',
        'qualitySwitch',
      ].sort(),
    );
    const sets = new Set(all.map((t) => t.stringSet));
    for (const s of ['1-3', '2-4', '3-5', '4-6', '1-4', '2-5', '*'])
      expect(sets.has(s as never)).toBe(true);
    expect(all.some((t) => t.mode === 'nameTones' && t.variant === 'tap')).toBe(true);
    expect(all.some((t) => t.anchor)).toBe(true);
    expect(all.some((t) => t.variant === 'tempo')).toBe(true);
    expect(all.some((t) => t.sevenths)).toBe(true);
    expect(all.some((t) => t.keyMode === 'major' && (t.degree === 2 || t.degree === 6))).toBe(true);
    expect(all.some((t) => t.keyMode === 'minor' && t.degree === 2)).toBe(true);
    // a theory step early, before any Find the chord
    const nameChord = CURRICULUM.findIndex((s) => s.targets[0].mode === 'nameChord');
    const find = CURRICULUM.findIndex((s) => s.targets[0].mode === 'find');
    expect(nameChord).toBeLessThan(find);
    // challenges are optional; nothing else is
    for (const s of CURRICULUM)
      expect(!!s.optional).toBe(s.targets.some((t) => t.anchor || t.variant === 'tempo'));
    // triads before sevenths
    const firstSeventh = CURRICULUM.findIndex((s) => s.targets.some((t) => t.sevenths));
    expect(CURRICULUM.slice(firstSeventh).every((s) => s.targets.every((t) => t.sevenths))).toBe(
      true,
    );
  });

  it('matches answers to the new kinds of target', () => {
    const tap: Target = {
      mode: 'nameTones',
      keyMode: 'major',
      degree: 4,
      stringSet: '2-4',
      variant: 'tap',
    };
    const item = (o: Partial<Item>): Item => ({
      mode: 'nameTones',
      key: 'E',
      degree: 4,
      quality: 'maj',
      stringSet: '*',
      inversion: '*',
      anchor: null,
      ...o,
    });
    expect(matchesTarget(tap, item({ variant: 'tap 3 s3' }))).toBe(true);
    expect(matchesTarget(tap, item({ variant: 'tap 3 s1' }))).toBe(false); // string 1 isn't in 2–4
    const sw: Target = {
      mode: 'qualitySwitch',
      keyMode: 'major',
      degree: 5,
      stringSet: '1-3',
      variant: 'min>maj',
    };
    const swItem = item({
      mode: 'qualitySwitch',
      degree: 5,
      quality: 'min',
      stringSet: '1-3',
      inversion: 'root',
    });
    expect(matchesTarget(sw, { ...swItem, variant: 'min>maj s2' })).toBe(true);
    expect(matchesTarget(sw, { ...swItem, variant: 'min>dim s2' })).toBe(false);
    const tempo: Target = {
      mode: 'progression',
      keyMode: 'major',
      degree: 0,
      stringSet: '2-4',
      variant: 'tempo',
    };
    const prog = item({ mode: 'progression', degree: 0, stringSet: '2-4', variant: undefined });
    expect(matchesTarget(tempo, prog)).toBe(false);
    expect(matchesTarget(tempo, { ...prog, variant: 'tempo' })).toBe(true);
    const root: Target = {
      mode: 'find',
      keyMode: 'major',
      degree: 0,
      stringSet: '2-4',
      anchor: true,
    };
    const findItem = item({ mode: 'find', degree: 0, stringSet: '2-4' });
    expect(matchesTarget(root, findItem)).toBe(false);
    expect(matchesTarget(root, { ...findItem, anchor: 6 })).toBe(true);
    const sev: Target = {
      mode: 'find',
      keyMode: 'major',
      degree: 4,
      stringSet: '2-5',
      sevenths: true,
    };
    const sevItem = item({ mode: 'find', degree: 4, stringSet: '2-5' });
    expect(matchesTarget(sev, sevItem)).toBe(false); // a triad
    expect(matchesTarget(sev, { ...sevItem, quality: '7' })).toBe(true);
  });

  it('optional challenges can be skipped; other steps cannot; skipped ones are not reviewed', () => {
    const i = CURRICULUM.findIndex((s) => s.optional);
    const before = Object.fromEntries(CURRICULUM.slice(0, i).map((s) => [s.id, 1]));
    const s = { passed: before };
    expect(currentIndex(s)).toBe(i);
    const skipped = skipStep(s, 5);
    expect(currentIndex(skipped)).toBe(i + 1);
    expect(learnedTargets(skipped).some((t) => t.anchor || t.variant === 'tempo')).toBe(false);
    // a normal step can't be skipped
    expect(skipStep(EMPTY_GUIDED, 5)).toEqual(EMPTY_GUIDED);
    // survives storage
    expect(sanitizeGuided(JSON.parse(JSON.stringify(skipped)))).toEqual(skipped);
  });
});

describe('warm-up', () => {
  const step = CURRICULUM[0];
  const learned = { passed: { [step.id]: 1 } };
  const DAY = 86_400_000;
  const now = new Date(2026, 10, 27, 18).getTime();

  it('opens the first session of the day, once something is learned', () => {
    const yesterday = [answer(step.targets[0], true, now - DAY)];
    expect(needsWarmup(yesterday, learned, now)).toBe(true);
    expect(needsWarmup([], learned, now)).toBe(true);
    // already practiced today (any mode): no warm-up
    expect(
      needsWarmup([...yesterday, answer(step.targets[1], true, now - 3_600_000)], learned, now),
    ).toBe(false);
    // nothing learned yet: nothing to warm up on
    expect(needsWarmup(yesterday, EMPTY_GUIDED, now)).toBe(false);
  });

  it('comes first, then the usual mix', () => {
    const k = sessionKinds(20, 0.6, WARMUP);
    expect(k).toHaveLength(20);
    expect(k.slice(0, WARMUP).every((x) => x === 'warmup')).toBe(true);
    expect(k.slice(WARMUP, WARMUP + NEW_FIRST).every((x) => x === 'new')).toBe(true);
    expect(k.filter((x) => x === 'warmup')).toHaveLength(WARMUP);
  });

  it('picks what is slipping from learned material', () => {
    const misses = [0, 1, 2, 3, 4].map((i) => answer(step.targets[1], false, now - DAY + i));
    const hits = [0, 1, 2, 3, 4].map((i) => answer(step.targets[0], true, now - DAY + 10 + i));
    const rand = seeded(2);
    let missed = 0;
    for (let i = 0; i < 50; i++) {
      const c = chooseTarget('warmup', [...misses, ...hits], learned, now, rand)!;
      expect(c.kind).toBe('warmup');
      if (targetId(c.target) === targetId(step.targets[1])) missed++;
    }
    expect(missed).toBeGreaterThan(35); // mostly the one that's been going wrong
  });
});

describe('time to count as solid', () => {
  it('tapping a chord tone gets longer than recalling a shape', () => {
    const tap: Target = {
      mode: 'nameTones',
      keyMode: 'major',
      degree: 4,
      stringSet: '2-4',
      variant: 'tap',
    };
    const shape: Target = { mode: 'fromTonic', keyMode: 'major', degree: 4, stringSet: '2-4' };
    expect(solidMs(tap)).toBe(10000);
    expect(solidMs(shape)).toBe(6000);
    // 8 s answers: solid for tapping a tone, not for a shape
    const log = (t: Target) => [0, 1, 2, 3, 4].map((i) => answer(t, true, i, 8000));
    expect(
      targetState(
        log(tap).map((e) => ({
          ...e,
          k: e.k.replace('|label', '|tap 3 s3').replace('|2-4|', '|*|'),
        })),
        tap,
      ).solid,
    ).toBe(true);
    expect(targetState(log(shape), shape).solid).toBe(false);
  });
});
