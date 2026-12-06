# Fretboard Chords

Learn where every diatonic chord lives on the guitar neck: its shapes, which note of the
chord each string is playing, and how chords in a key connect. Fretboard Chords is a
free, offline-first web app you can install on your phone and use with the guitar in your
lap.

**▶ Open the app: https://shushz.github.io/fretboard-chords/**

It works in any modern browser and can be installed to the home screen (Android: Chrome
menu → _Install app_; iOS: Share → _Add to Home Screen_). After the first visit it runs
fully offline.

<p>
  <img src="docs/screenshots/readme/find-the-chord.png" width="24%" alt="Find the chord: F♯m i on strings 1–3, answered correctly, with roles R, ♭3 and 5 shown">
  <img src="docs/screenshots/readme/from-the-tonic.png" width="24%" alt="From the tonic: from the i chord, the iv found with the Smooth badge">
  <img src="docs/screenshots/readme/name-the-tones.png" width="24%" alt="Name the tones: labeling each note of a shape with role buttons">
  <img src="docs/screenshots/readme/chord-explorer-dark.png" width="24%" alt="Chord explorer in dark mode showing a C♯7 drop-2 voicing">
</p>

## Guided practice

Not sure what to practice? **Guided practice** picks for you. It follows a path of 107 small
steps through every mode, organized by shape, not key: one string set and one shape of the
tonic at a time, with a random key on every question (a move between shapes is the same in
every key). It starts with _From the tonic_ in root position on strings 2–4, adds the other
inversions, chord names, next/previous shape, naming and tapping chord tones, quality switch,
takes away the role hints, then moves to _Find the chord_ in each inversion and progression
walks, string set by string set (with optional challenges: tap the root too, progressions in
time). Then strings 4–6, iii and vii°, minor keys, and seventh chords.

The day's first session opens with a 4-question **warm-up** on learned material that's slipping
or overdue. Each session is then about 60% new material from the current step, 25% reviews of what you got
wrong or haven't seen lately, and 15% spot checks of earlier steps; when the old material
slips, fewer new questions come in. A step is passed when each of its questions has been right
4 of the last 5 times without being slow. The home screen shows the current step, a progress
bar and **still solid**, your recent score on what's already passed.

<p>
  <img src="docs/screenshots/readme/home.png" width="24%" alt="Home screen: Guided practice with the current step, its progress bar and how many targets are solid">
  <img src="docs/screenshots/readme/guided.png" width="24%" alt="A guided question: a new From-the-tonic question, I in root position to IV on strings 2–4, in a random key">
</p>

## What you practice

Pick a key, the chords you care about (the core set by default, e.g. i, iv, V, ii°, ♭VI,
♭VII in minor), a group of strings and a fret window. Then choose a mode:

| Mode                      | What you do                                                                                                                                                                                                                                                                                                   |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Find the chord**        | “F♯m · iv · strings 2–4 · frets 6–10”: tap the chord. Any valid shape in the window counts; a miss shows every right shape with its roles. Optional _anchored_ variant: tap the root on string 6 or 5 too (that string is lightly marked), before or after the chord; the answer is checked once both are in. |
| **From the tonic**        | You're shown the I/i chord; find the IV, V, vi… nearby (within 2 frets of the window counts). A **Smooth ✦** badge marks the shape with the least movement.                                                                                                                                                   |
| **Next / previous shape** | You're shown one shape; find the next one up (or down) the neck on the same strings.                                                                                                                                                                                                                          |
| **Name the tones**        | Label each note of a shown shape as R, ♭3, 3, 5, ♭7…, or the reverse: “tap the ♭3 of V on string 2”.                                                                                                                                                                                                          |
| **Quality switch**        | Turn a major chord minor (or back) by moving the one note that has to move. Extensions: minor ↔ diminished, major → augmented, V → V7, maj7 ↔ 7, m7 ↔ m7♭5.                                                                                                                                                   |
| **Progression walk**      | Walk real progressions (I–vi–ii–V, i–♭VI–♭VII–i, ii°–V–i, …) chord by chord, staying close to the last shape. Optional tempo mode.                                                                                                                                                                            |
| **Name the chord**        | “In E♭m, what is iv?” → A♭m (not G♯m); “what chord is on the 4th degree?”, where the quality counts too (A♭m or A♭?); and the reverse.                                                                                                                                                                        |

Every mode works with **triads or seventh chords** (drop-2 voicings on four strings, or
R–3–7 shells), in **one key or a random key** per question.

### Progress and review

- **Getting better?** The Progress screen charts each day you practiced: how often you were
  right and how long right answers took, with a plain summary (“In your last 5 practice
  days: 72% right (+23 points), 4.3 s per right answer (−1.0 s)…”). Filter by mode.
- **What to practice:** a map of chords by numeral (across all keys) × string set, colored
  by recent accuracy. Tap a cell to see that chord's trend and practice it.
- **Spaced repetition** steers questions toward what's due and what's weak. Reviews go by
  question type, not key (an answer in any key counts; a review asks in a random key), and
  _Review due items_ offers at most one session a day, most important first. _Practice these_
  drills your 10 weakest question types.
- **All time:** after a month of practice, the charts can also show every week since you
  started, compared with your first weeks. Older days are stored as compact daily summaries,
  so a year of daily practice takes well under 1 MB.
- Export and import your progress as JSON. Everything stays on your device; the app asks the
  browser to keep it, and Progress reminds you when you haven't backed up for a while.

<p>
  <img src="docs/screenshots/readme/progression-walk-landscape.png" width="48%" alt="Progression walk in landscape: board on the left, the progression and feedback on the right">
  <img src="docs/screenshots/readme/progress.png" width="24%" alt="Progress screen: summary, charts of right answers and answer time per practice day">
  <img src="docs/screenshots/readme/progress-map.png" width="24%" alt="What to practice: chords by numeral × string set, colored by recent accuracy">
</p>

### Music details it gets right

- **Correct spelling in every key.** Notes are spelled from the key's letters, never
  from pitch alone. In G♯ minor the V chord is D♯–F𝄪–A♯, and in E♭ minor the ii° is
  F–A♭–C♭. Theoretical keys such as G♭m can be enabled and are spelled with double flats.
- **Your choice of enharmonic keys** (D♭ or C♯, E♭m or D♯m, …), harmonic V/V7 or natural
  v in minor, and which string sets to practice. These are all preferences, not hard-coded.
- **Plucked-string sound**, synthesized in the browser: you hear each note you tap, a
  strum when you're right, a muted thunk when you're not.
- **Hints you control.** Role labels and colors on a given shape can be hidden, since
  they give the answer away; the chord's root on string 6/5 can be shown as a landmark
  after answering (default), while answering, or never; when tapping a chord tone, the
  key's root is shown faded as a point to count from, on string 6, 5 or 4 near the
  chord where it can be (another string otherwise).
- **Accidentals stand out.** ♯ and ♭ in key and chord names are colored, so E♭ and E
  differ at a glance.
- **Help built in.** _Help & about_ explains getting started, the main ideas (roles,
  numerals, string sets, inversions, anchors…) and every mode; each mode's setup has a
  short _How it works_.

<p>
  <img src="docs/screenshots/readme/quality-switch-dark.png" width="24%" alt="Quality switch in dark mode: D major turned minor by moving the 3rd down a fret">
  <img src="docs/screenshots/readme/help.png" width="24%" alt="Help & about: getting started, the main ideas, every mode">
</p>

## Development

Built with TypeScript, [Vite](https://vitejs.dev/) and [Preact](https://preactjs.com/),
with an SVG fretboard and the Web Audio API. There's no backend: it's a static PWA
(service worker via `vite-plugin-pwa`) with progress stored in IndexedDB.

```bash
npm install
npm run dev        # dev server at http://localhost:5173/fretboard-chords/
```

| Command            | What it does                                                                                                      |
| ------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `npm test`         | Unit tests (Vitest), including property tests that check every mode against generated setups in all 24 keys       |
| `npm run test:e2e` | End-to-end tests (Playwright) at phone size                                                                       |
| `npm run audit`    | Automated walkthrough of every screen at 4 sizes, light and dark: errors, overflow, tap targets ≥ 44 px, contrast |
| `npm run lint`     | ESLint and Prettier                                                                                               |
| `npm run build`    | Production build into `dist/`                                                                                     |

Playwright needs a Chromium build: `npx playwright install chromium`.

CI runs lint, tests, build, e2e and the audit on every pull request. Every pull request
also gets a **live preview** (with its own storage and demo data) at
`https://shushz.github.io/fretboard-chords/pr-preview/pr-<number>/`, linked at the top of the PR
description.
Every push to `main` deploys the live app to GitHub Pages.

### Project layout

```
src/
  theory/      notes, spelling, keys, chords, roles (pure TypeScript)
  fretboard/   tuning, voicing enumeration, anchors, movement (pure TypeScript)
  exercises/   one folder per mode: question generation + grading (pure) and its UI
  progress/    item stats, spaced repetition, IndexedDB, backup
  audio/       plucked-string synth and feedback sounds
  prefs/       preferences model and storage
  ui/          fretboard component, screens, theme
tests/e2e/     Playwright specs (incl. the audit walkthrough)
docs/          changelog, decisions log, progress, screenshots
```

### Documentation

- [`SPEC.md`](SPEC.md): product spec and music-theory rules (the source of truth)
- [`docs/DECISIONS.md`](docs/DECISIONS.md): design decisions and why they were made
- [`docs/CHANGELOG.md`](docs/CHANGELOG.md): one line per change
- [`docs/PROGRESS.md`](docs/PROGRESS.md): milestone status
- [`CLAUDE.md`](CLAUDE.md): working rules for contributors, including AI agents

## Contributing

Issues and pull requests are welcome. Before opening a PR, run
`npm run lint && npm test && npm run build`, plus `npm run test:e2e` for UI changes. Any
change to music theory or fretboard logic needs unit tests.

## License

[MIT](LICENSE)
