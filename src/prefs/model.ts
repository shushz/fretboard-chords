/**
 * Preferences model (SPEC §7.1). Every musical choice with more than one valid option
 * lives here with a default; nothing else in the app hard-codes such choices.
 */
import type { HarmonyOptions, NumeralOptions, SymbolOptions } from '../theory/chords';
import { DEFAULT_SPELLING, type SpellingOptions } from '../theory/keys';
import type { FretWindow, StringSetId } from '../fretboard/regions';
import type { FretRange } from '../fretboard/tuning';
import type { ChordMember } from '../theory/roles';

/**
 * The root on string 6/5 near a chord shape (a "root anchor", SPEC §4.1), shown dimmed as
 * a hint: never, after answering, or while answering too.
 */
export type RootHint = 'never' | 'after' | 'during';
export type Theme = 'system' | 'light' | 'dark';
export type SessionLength =
  { kind: 'questions'; count: number } | { kind: 'minutes'; minutes: number };

export interface Preferences {
  version: 1;
  spelling: SpellingOptions;
  harmony: HarmonyOptions;
  fretboard: {
    /** Enabled triad string sets. */
    stringSets: StringSetId[];
    fretRange: FretRange;
    window: FretWindow;
    /** Pick a random window for each session instead of the default one. */
    randomWindow: boolean;
    allowOutside: boolean;
    maxSpan: number;
    rootHint: RootHint;
    leftHanded: boolean;
    showNoteNames: boolean;
    showRoles: boolean;
    showFretNumbers: boolean;
  };
  sevenths: {
    enabled: boolean;
    drop2Sets: StringSetId[];
    shells: boolean;
  };
  practice: {
    sessionLength: SessionLength;
    masteryAccuracy: number;
    masteryTimeTriadMs: number;
    masteryTimeSeventhMs: number;
    freshShare: number;
    tempoBpm: number;
    tempoBeats: number;
    /** Quality-switch extensions (SPEC §5.7) and the "name the new chord" step. */
    switchMinDim: boolean;
    switchMajAug: boolean;
    switchDom7: boolean;
    switchNameChord: boolean;
    /**
     * Show roles and role colors on the shape a question gives you (From the tonic,
     * Next/previous shape) before you answer. Off = neutral notes; they're a hint.
     */
    givenShapeRoles: boolean;
    /**
     * Tap a chord tone (Name the tones): show the key's root, faded, as a point to count
     * from: on a bass string (6, 5, 4) near the window where possible. A hint.
     */
    tapKeyRoot: boolean;
    /**
     * Find the chord: also tap the root on string 6 or 5 (the anchored variant). Not shown
     * in Preferences: it's the default for a new setup, set in the Find the chord setup.
     */
    tapRoot: boolean;
  };
  sound: {
    volume: number;
    muted: boolean;
    strumMs: number;
  };
  look: {
    theme: Theme;
    roleColors: Record<ChordMember, string>;
  };
}

export const DEFAULT_ROLE_COLORS: Record<ChordMember, string> = {
  root: '#e5484d',
  third: '#3e8ef7',
  fifth: '#f5a524',
  seventh: '#a35bf0',
};

export const DEFAULT_PREFERENCES: Preferences = {
  version: 1,
  spelling: { ...DEFAULT_SPELLING, pairs: { ...DEFAULT_SPELLING.pairs } },
  harmony: { minorV: 'harmonic' },
  fretboard: {
    stringSets: ['1-3', '2-4'],
    fretRange: 15,
    window: { start: 5, width: 5 },
    randomWindow: false,
    allowOutside: false,
    maxSpan: 4,
    rootHint: 'after',
    leftHanded: false,
    showNoteNames: false,
    showRoles: true,
    showFretNumbers: true,
  },
  sevenths: { enabled: false, drop2Sets: ['1-4', '2-5'], shells: false },
  practice: {
    sessionLength: { kind: 'questions', count: 20 },
    masteryAccuracy: 0.9,
    masteryTimeTriadMs: 3000,
    masteryTimeSeventhMs: 5000,
    freshShare: 0.2,
    tempoBpm: 60,
    tempoBeats: 4,
    switchMinDim: false,
    switchMajAug: false,
    switchDom7: false,
    switchNameChord: false,
    givenShapeRoles: true,
    tapKeyRoot: true,
    tapRoot: false,
  },
  sound: { volume: 0.8, muted: false, strumMs: 30 },
  look: { theme: 'system', roleColors: { ...DEFAULT_ROLE_COLORS } },
};

type Json = unknown;

function isObj(v: Json): v is Record<string, Json> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/**
 * Merge stored (possibly partial, older or corrupt) preferences onto the defaults.
 * Unknown keys are dropped; values of the wrong type fall back to the default.
 */
export function mergePreferences(
  stored: Json,
  base: Preferences = DEFAULT_PREFERENCES,
): Preferences {
  const p = mergeValue(base, stored) as Preferences;
  // "Root anchor" Off / Ghost / Required became a hint (rootHint) plus the Find the chord
  // option "Also tap the root" (tapRoot); the anchor-string choice is automatic now.
  const oldAnchor = isObj(stored) && isObj(stored.fretboard) ? stored.fretboard.anchor : undefined;
  const hadHint = isObj(stored) && isObj(stored.fretboard) && 'rootHint' in stored.fretboard;
  if (!hadHint && typeof oldAnchor === 'string') {
    p.fretboard.rootHint = oldAnchor === 'off' ? 'never' : 'after';
    if (oldAnchor === 'required') p.practice.tapRoot = true;
  }
  // The per-pair "Default" (auto) option was removed: pin each pair to the choice it
  // resolved to, so existing spellings don't change.
  for (const id of Object.keys(p.spelling.pairs) as (keyof typeof p.spelling.pairs)[]) {
    if (p.spelling.pairs[id] === 'auto') p.spelling.pairs[id] = p.spelling.prefer;
  }
  return p;
}

function mergeValue(def: Json, val: Json): Json {
  if (val === undefined) return clone(def);
  if (isObj(def)) {
    if (!isObj(val)) return clone(def);
    // Discriminated unions (sessionLength): accept the stored object if its kind is known.
    if ('kind' in def) return isValidSessionLength(val) ? { ...val } : clone(def);
    const out: Record<string, Json> = {};
    for (const k of Object.keys(def)) out[k] = mergeValue(def[k], val[k]);
    return out;
  }
  if (Array.isArray(def)) {
    if (!Array.isArray(val)) return clone(def);
    const sample = def[0];
    return val.filter((x) => sample === undefined || typeof x === typeof sample);
  }
  return typeof val === typeof def ? val : def;
}

function isValidSessionLength(v: Record<string, Json>): boolean {
  return (
    (v.kind === 'questions' && typeof v.count === 'number' && v.count > 0) ||
    (v.kind === 'minutes' && typeof v.minutes === 'number' && v.minutes > 0)
  );
}

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

/**
 * Notation is always proper music symbols (owner decision): ♯ ♭ 𝄪 𝄫, ° and ø7, ♭3.
 * The theory layer still supports ASCII (used internally for keys and item ids).
 */
export function symbolOptions(_p?: Preferences): SymbolOptions {
  return { glyphs: true, dimStyle: 'symbol' };
}

export function numeralOptions(_p?: Preferences): NumeralOptions {
  return { glyphs: true, dimStyle: 'symbol' };
}

/** Strings a root anchor can be on: the nearest root on each that fits is shown. */
export const ANCHOR_STRINGS: readonly (5 | 6)[] = [6, 5];

/** Immutable deep update helper: `update(p, (d) => { d.sound.muted = true; })`. */
export function updatePreferences(p: Preferences, fn: (draft: Preferences) => void): Preferences {
  const d = clone(p);
  fn(d);
  return d;
}
