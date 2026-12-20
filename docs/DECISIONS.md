# Decisions

Choices made without the owner present. Newest last.
Format: **date — decision.** Why. Alternatives. How to change it (preference name, if any).

- **2026-11-20 — Delivered as an offline PWA, not a native Android app.** Can be built
  and tested fully in cloud sessions; installable from Chrome on Android. A Capacitor/TWA
  wrapper remains possible later.
- **2026-11-20 — Theoretical keys (e.g. G♭m) are off by default** and map to their
  enharmonic key (F♯m). Preference: allow theoretical keys.
- **2026-11-20 — Toolchain pins: Preact 10.x, TypeScript ~6.0, ESLint 9, `@playwright/test`
  pinned to 1.63.0.** Preact 11 and TypeScript 7 are new majors that some plugins
  (`typescript-eslint` requires TS < 6.1, `@testing-library/preact`) don't support yet;
  Playwright is pinned to the version whose Chromium is pre-installed in the cloud
  sessions. Alternatives: latest majors. Change: bump in `package.json` once peers allow.
- **2026-11-20 — Branch/merge flow.** Each milestone is developed on `m<NN>-name`, opened
  as a PR against `main` and merged with a merge commit by the agent (per runbook).
- **2026-11-20 — Global "prefer ♯/♭" vs. per-pair toggles.** Each enharmonic pair toggle
  takes `sharp`, `flat` or `auto`; `auto` follows the global preference. Defaults are
  the explicit SPEC values (D♭, G♭, B, B♭m, E♭m, G♯m), global default ♭. Input aliases
  (e.g. "A♯m") resolve to the preferred member of the pair (B♭m by default).
  Preferences: `spelling.prefer`, `spelling.pairs[...]`.
- **2026-11-20 — Key parsing accepts prefix accidentals** ("bEm" = E♭m), `x` for 𝄪, and
  "maj/major/min/minor/m/M" suffixes.
- **2026-11-20 — Numeral/symbol style is one `dimStyle` switch** (`symbol`: °, ø7 ·
  `text`: dim, 7♭5/m7♭5). Covers "° vs dim" and "iiø7 vs ii7♭5" from SPEC §7.1.
  Seventh numerals: Imaj7, ii7, V7, viiø7 (lowercase numeral implies minor).
- **2026-11-20 — Role set includes `#5` and `bb7`** in addition to SPEC's list, so
  augmented and diminished-7 chords (quality-switch extensions) have labels.
- **2026-11-20 — Voicing span is inclusive** (frets 5–8 = span 4), matching how fret
  windows are counted ("width 5 = frets 5–9"); open strings count as fret 0.
  Preference: `fretboard.maxSpan` (default 4).
- **2026-11-20 — "Next/previous shape" ordering uses the average fret** of a voicing on
  the same string set; ties in anchor distance prefer the lower fret. Movement between
  voicings = sum of per-string fret differences.
- **2026-11-20 — Visual style "Workshop".** Neutral warm-gray surfaces, a single blue
  accent, a wood-tone fretboard (maple in light, rosewood in dark), system font stack
  (no web fonts — offline). Light/dark/system via `look.theme`. Role colors by chord
  member: root red, 3rd blue, 5th amber, 7th violet (`look.roleColors`, editable).
- **2026-11-20 — Horizontal neck, string 1 on top (tab orientation), equal fret widths.**
  On narrow screens the board shows the region window plus context frets so every
  cell stays ≥ 44 px; when the screen is wide enough (landscape/tablet) the whole neck
  is shown. Left-handed mirrors horizontally (`fretboard.leftHanded`).
- **2026-11-20 — Preferences stored in IndexedDB via `idb-keyval`** (~600 B gzipped).
  Stored data is merged onto defaults, so new preferences get their default
  automatically. Falls back to in-memory defaults if IndexedDB is unavailable.
- **2026-11-20 — Chord explorer screen** added as the M4 showcase for the fretboard view
  (all voicings of a diatonic chord in a region, roles, ghost anchors). Not in the SPEC
  mode list; it's a reference/learning screen and stays useful.
- **2026-11-20 — Hash routing** (`#/explore`, `#/prefs`) so deep links work on GitHub
  Pages without server rewrites.
- **2026-11-20 — Audio: Karplus–Strong rendered to buffers in JS** (allpass-tuned, ~±20
  cents verified in tests), cached per MIDI note, through a light compressor. Strum goes
  low → high with `sound.strumMs` between strings. Wrong answers play a short damped
  low-E "thunk". A mute button sits in the top bar (`sound.muted`). Couldn't listen to
  the output in the cloud session — tone is tuned by numbers only; adjust
  `DEFAULT_PLUCK` in `src/audio/synth.ts` if it sounds off.
- **2026-11-20 — Find the chord: grading is automatic** once every string of the set (plus
  the anchor string when required) has a note; tapping a string again moves the note,
  tapping the same note removes it; taps outside the required strings are ignored.
  "Show answer" counts as wrong. No auto-advance — a big Next button (one-handed use).
- **2026-11-20 — Ghost anchors appear in feedback, not during the question**, so the
  anchor root doesn't give the answer away; in "required" mode the anchor string is
  named in the prompt. Anchor roots are accepted anywhere on that string within the
  window ± 2 frets.
- **2026-11-20 — Mode-1 items don't include the inversion** (`inversion: '*'`): the user
  chooses which valid shape to play, so stats are per key × degree × string set
  (× anchor string). Modes that _show_ a specific shape will track inversions.
- **2026-11-20 — Last practice setup is remembered per device** in `localStorage` (a
  convenience, not a preference).
- **2026-11-20 — Progress storage: two IndexedDB records** (`stats`: item key → stats,
  `daily`: date → attempts/correct/ms) instead of a full attempt log; enough for
  rolling accuracy (last 10), median time, Leitner box/due date, streak, minutes and a
  14-day trend while staying small. "Minutes practiced" sums answer times, capped at
  60 s per answer.
- **2026-11-20 — Leitner boxes 1–5** with intervals 0 / 10 min / 1 day / 3 days / 7 days;
  wrong → box 1. Mastery = ≥ 90 % of the last 10 _and_ median correct time ≤ 3 s
  (triads) / 5 s (sevenths) — so an item needs 10 attempts before it can be mastered.
- **2026-11-20 — Weakest items** need ≥ 3 attempts; score = 2 × error rate + slowness
  (median time relative to the mastery time, capped).
- **2026-11-20 — Import replaces** (doesn't merge) progress and preferences, after a
  confirmation; invalid entries are skipped and counted.
- **2026-11-20 — PWA via `vite-plugin-pwa` (generateSW, autoUpdate, skipWaiting +
  clientsClaim)**: every built asset is precached; the app reloads into the new version
  automatically after an update. Icons are rendered from `public/icon.svg` with
  `node scripts/make-icons.mjs` (uses the local Chromium) and committed as PNGs.
  `npm audit` reports moderate advisories in build-time-only Workbox dependencies
  (glob/minimatch); they don't ship to the browser.
- **2026-11-20 — Deploy workflow** builds and publishes `dist/` to GitHub Pages on every
  push to `main` (`actions/configure-pages` with `enablement: true`). If Pages isn't
  enabled for the repo, the owner needs to set Settings → Pages → Source: GitHub Actions.
- **2026-11-20 — Shared tap-answer UI (`TapQuestion`)** used by modes 1–3 (and later the
  progression walk), so tap rules, feedback, reveal and sounds behave the same everywhere.
- **2026-11-20 — Mode 2 (From the tonic):** the target is any selected degree except I/i
  (all core degrees except the tonic if only I/i is selected). The tonic shape is shown
  with its roles and played; any valid voicing in the region is correct; the "Smooth ✦"
  badge marks a voicing with minimal total fret movement. On a miss, the smoothest
  shape(s) are revealed. Item inversion = the shown tonic's inversion.
- **2026-11-20 — Mode 3 (Next/previous shape):** the shown shape lies in the window; the
  answer is the adjacent shape on the whole neck (may lie outside the window, so the
  board widens to include both). Direction up/down/both is a setup option
  (`config.variant`). Item = shown inversion + direction.
- **2026-11-20 — Mode 4 (Name the tones):** "Label" variant asks string by string from
  the bass up, with big role buttons (R, b3, 3, b5, 5; + b7, 7 for sevenths) colored by
  role, plus Undo; graded when every note is labeled (all must be right). "Tap"
  variant asks for a role on one string; any fret on that string with the right pitch
  class counts (questions are only generated when such a fret exists in the window).
  Setup option: label / tap / both (both balances the two variants ~50/50).
  Tap-variant items use `stringSet: '*'` and record role + string in the variant.
- **2026-11-20 — Mode 7 (Quality switch):** source chords are the selected diatonic
  degrees; the target has the same root. One tap answers: tapping the note that must
  move just selects it, tapping its destination is correct, tapping any other note (or a
  wrong fret) is an error. Roles are hidden until answered. Extensions are preferences
  (`practice.switchMinDim`, `switchMajAug`, `switchDom7`, all off): min ↔ dim, maj → aug
  (aug → maj omitted: no diatonic augmented source), and V → V7 by moving the root down
  a whole step to b7 (a rootless dominant shape on 3 strings; only from the V chord).
  With sevenths on, the switches are maj7 ↔ 7 and m7 ↔ m7b5. The "name the new chord"
  step (`practice.switchNameChord`) is practice feedback only and isn't scored.
  Item variant records `from>to` and the string that carries the moving tone.
- **2026-11-20 — Mode 5 (Progression walk):** one session "question" = one progression;
  each chord is graded and tracked as its own attempt (item per key × degree × string
  set). The previous chord stays on the board dimmed; "Smooth ✦" marks a minimal-movement
  choice; a miss reveals the smoothest shape and the walk continues from it. Correct
  steps auto-advance after 0.7 s; at the end the user's voicings are played back as a
  progression (▶ Replay). If the session window has no shape for some chord on a string
  set, the window is widened by up to 3 frets for that progression (shown in the prompt).
  Tempo mode (setup toggle) allows `practice.tempoBeats` beats at `practice.tempoBpm`
  per chord; running out of time counts as a miss.
- **2026-11-20 — Mode 6 (Name the chord):** 4 options. Forward distractors always
  include the enharmonic misspelling when the root has an accidental (G♯m for A♭m), then
  a random mix of: right root/wrong quality, neighboring degrees, the same degree in the
  relative key. Reverse distractors include the case-flipped numeral (IV for iv) plus
  other diatonic numerals. The chord is played after answering. The typed-answer
  variant is left for later (SPEC says "later").
- **2026-11-20 — Question selection weights (SPEC §6):** for each question, with
  probability `practice.freshShare` (20 %) all candidates weigh the same; otherwise
  unseen items weigh 1 and seen items 1 + 4 × error rate + slowness (0–2) + 1.5 if due,
  while mastered items that aren't due weigh 0.25. These multiply the string-set tier
  weights (primary sets ×3).
- **2026-11-20 — Weak-spot drilling and reviews** run as targeted sessions: "Drill these"
  (stats, weakest 10) and "Review due items" (home, up to 20 most overdue). Each question
  targets one item via a config built from the item (mode, key, degree, string set,
  anchor, variant) and a selection weight that strongly prefers the exact item
  (inversion etc.). Progression-walk items are drilled with Find the chord. If an item
  has no question in the default window, up to 5 random windows are tried, then the item
  is skipped.
- **2026-11-20 — Sevenths:** 4-string sets (1–4, 2–5, 3–6) use drop-2 voicings only (the
  SPEC's choice; close/drop-3 shapes are filtered out) with one extra fret of span
  (default max span 4 → 5 for drop-2, needed e.g. for root-position maj7 on 2–5); every
  set then has exactly 4 inversions per octave. With `sevenths.shells`, 3-string sets
  give R–3–7 shells. All seven modes accept sevenths; the quality switch uses maj7 ↔ 7
  and m7 ↔ m7b5. The setup screen suggests sevenths once ≥ 80 % of the key's core degrees
  have a mastered triad item. The Chord explorer gained a Triads/Sevenths switch.
- **2026-11-20 — From the tonic: random tonic shape + no repeated questions** (owner
  request). By default the shown I/i shape is picked from every shape on the neck on the
  enabled string sets, and the question's region is a fret window of the usual width
  centered on it (`windowAround`); "Inside the fret window" keeps the previous behavior.
  Setup option "Tonic shape" (`config.variant`: `neck` default / `window`). Consecutive
  questions prefer a different tonic shape _and_ a different target; if that's
  impossible (e.g. one target selected) they still always differ in at least one of the
  two. Only a config with exactly one possible question can repeat.
- **2026-11-20 — Random key** (owner request). Setup "Key choice": One key / Random key;
  random keys come from major, minor or both, drawn from the keys selectable under the
  spelling preferences (enharmonic choices respected; theoretical keys only when
  allowed). A new key every question (every progression in the walk), never the same
  key twice in a row. Chord selection is kept per mode (`degreesByMode`, default core
  sets); with "both" the progression picker offers only "Random". If a drawn key has no
  question for the setup, up to 5 other keys are tried before skipping. Stats stay per
  key. The sevenths suggestion is hidden in random-key sessions. Config fields:
  `randomKey`, `degreesByMode`.
- **2026-11-20 — Fretboard layout fixes** (owner feedback). Fret numbers sit below the
  wood, clear of the fret wires. The region highlight hugs its strings (±32 % of a string
  gap) so its dashed border no longer runs through the fret dots, and the dots are drawn
  above the dimming so they stay readable outside the region. On short landscape screens
  (wider than tall, < 600 px high) the question, buttons and feedback move to a 280 px
  side column and the board fills the rest; the visible fret range is sized so tap cells
  stay ≥ 44 px in both directions.
- **2026-11-20 — No chord is silently skipped any more** (owner report: F minor i/♭VI and
  F♯m V "missing" in frets 5–9 on strings 1–3 — their shapes there sit at 4–6 and 8–10/9–10,
  straddling the window). Practice modes now widen the window for that question by the
  fewest frets needed (`fittingRegion`, max 5; on the default string sets never more than
  2, usually 1); the prompt shows the widened frets. Applies to Find the chord, From the
  tonic, Next/previous shape, Name the tones (label), Quality switch and the progression
  walk (which already did this, limit raised from 3 to 5). The Chord explorer keeps the
  user's window but shows shapes outside it faded, and when none fits says so and names
  the nearest frets; ▶ Play then plays the nearest shape.
- **2026-11-20 — Review/drill sessions no longer repeat one question** (owner report: after
  a progression walk, "Review" asked the same IV again and again). Review and drill sessions
  used to be padded to ≥ 10 questions by cycling the items. Now "Review due items" asks
  each due item once and "Drill these" asks each weak item twice, never back to back when
  there is more than one item; a repeated item gets a different random fret window, so it
  is never the identical question.
- **2026-11-20 — Progression list with random keys from both modes** shows all ten
  progressions, labeled "(major)" / "(minor)" (it previously offered only "Random");
  choosing one limits the random keys to that progression's mode.
- **2026-11-20 — Notation is always music symbols** (owner decision). The "Accidental
  symbols", "Diminished labels" and "Role labels" preferences are removed: the app always
  shows ♯ ♭ 𝄪 𝄫, ° / ø7 (vii°, iiø7) and ♭3 / ♭5 / ♭7. ASCII stays internal (key and item
  ids). This deliberately narrows SPEC §7.1 and the CLAUDE.md "label style" example;
  stored values of the old settings are ignored.
- **2026-11-20 — Optional hint on given shapes** (owner request). New preference
  `practice.givenShapeRoles` (default on, also a toggle in the From the tonic and
  Next/previous shape setup). Off: the shape a question shows has no role labels, no role
  colors and the prompt doesn't name its inversion until you answer. Quality switch and
  Name the tones already hide roles before answering.
- **2026-11-20 — Automated checks** (owner request). `src/exercises/properties.test.ts`
  checks every mode against generated setups (all keys, chords, string sets, windows):
  every chord is askable, grading is exact, no identical consecutive questions, setup
  lists never empty, random keys never repeat. `npm run audit` (also in CI) walks every
  screen and mode at 4 sizes × light/dark and fails on page errors, horizontal overflow,
  off-screen controls, tap targets < 44 px and low contrast (WCAG 4.5:1 text, 3:1 bold
  note labels). The written critique pass runs only when the owner asks.
- **2026-11-20 — Fixes from the first audit:** the board no longer shrinks below 44 px tap
  cells (it scrolls sideways, centered on the region; the explorer's Play button no longer
  squeezes it); the open-string column is wider; labels on role colors pick dark or white
  text for contrast; light-theme muted/green/red text and dark-theme red fills darkened;
  "End" is a full-size target; Quality switch gained "Show answer"; the session summary's
  median time counts correct answers only; Name the tones keeps role colors on wrong
  labels (red ring) and explains each string; landscape side-column buttons stack.
- **2026-11-20 — Audit recommendations accepted by the owner (all nine):**
  1. Practice setup: compact mode picker (2 columns on phones, 4 on wide screens), only
     the selected mode's description shown — key and chords now on the first screen.
  2. Preferences: "Labels & hints" section — "Role labels in the chord explorer", "Note
     names under role labels", "Fret numbers", "Show roles on the given shape".
  3. Spelling: global ♭/♯ default and the per-pair "Default" option removed; one ♭/♯
     choice per pair. Stored "auto" pairs are pinned to what they resolved to.
  4. From the tonic / Next shape: after answering, the given shape fades and a key names
     it ("i (given)" vs "♭VII").
  5. A board wider than the screen fades the edge with more frets and shows ‹ / › on the
     fret-number row.
  6. Screens ≥ 700 px wide (tablets) use the side-column layout of phone landscape. Notes
     weren't enlarged: at that width the board column has no room to grow.
  7. Sevenths: string sets shown as two labeled groups, "Drop-2 (4 notes)" and "Shells
     (R–3–7)", in the explorer and in practice setup.
  8. Progression walk: session length counts chords (counter shows chords done, "2 / 20 chords"), not progressions;
     a session ends after the progression that reaches the count.
  9. Progress heat grid: column headings 1–7 and each empty cell names its degree.
- **2026-11-20 — MIT license** (owner: any permissive license). README screenshots live in
  `docs/screenshots/readme/` and are regenerated by
  `README_SHOTS=1 npx playwright test tests/e2e/readme-shots.spec.ts --trace off`.
- **2026-11-21 — Name the chord: no option can be ruled out at a glance** (owner report).
  The Roman numeral already states the quality (iv = minor, ii° = diminished, V7), so all
  forward options now share the answer's quality and the question tests the root and its
  spelling: wrong accidental (A for A♭), neighboring and 4th/5th-related scale degrees,
  and sometimes the misspelling (G♯ for A♭), but only together with a second same-pitch
  pair so a pair never reveals the answer. Double accidentals appear only in keys that use
  them. Reverse options are all written with the chord's quality (all lowercase for a minor
  chord, all ° for a diminished one); the old case-flipped distractor ("IV" for A♭m, and
  nonsense like "II°") is gone. The tonic is never asked (it's always the key's name), and
  the same chord is never asked twice in a row in either direction.
- **2026-11-21 — Name the chord: "scale degree → chord" question type** (owner request).
  "In E♭m, what chord is on the 4th degree?" states no quality, so options form a 2 × 2
  grid: {right root, a plausible wrong root} × {right quality, its common mix-up}
  (major ↔ minor, dim → minor, maj7 ↔ 7, m7 ↔ 7, m7♭5 → m7). Knowing only the root or only
  the quality leaves a coin flip. In a minor key the V chord's mix-up is never the other V
  (natural v / harmonic V), which would be arguable rather than wrong; it uses ° / ø7.
  Setup "Question type": Numeral → chord, Scale degree → chord, Chord → numeral, Mix
  (default). Degrees are counted on the natural-minor scale in minor keys.
- **2026-11-22 — Navigation and help** (owner requests). Home no longer has a second
  Preferences entry (the gear is the one way in, on every screen). Preferences and the new
  Help & about page open "on top": the practice session or the chord explorer stays alive
  underneath and Back returns to it; if a setting changed while a question was unanswered,
  that question is regenerated with the new settings. Help & about covers getting started,
  the main ideas (roles, numerals, string sets, fret window, inversions, anchors, Smooth,
  review/mastery), every mode, tips, privacy, and contact via GitHub issues; each mode's
  setup also has a "How it works" note. No welcome card or pop-ups (owner: annoying).
  Version = build time + short commit, stamped at build (`__BUILD_TIME__`,
  `__BUILD_COMMIT__`), shown in small print on Home and in Help & about.
- **2026-11-22 — Progress redesigned around "am I getting better?" and "what should I
  practice?"** (owner request). New per-answer log (`progress/log.ts`, IndexedDB key `log`,
  capped at 20 000 answers ≈ 1–2 MB, included in backups) makes trends possible; item stats
  only hold the current state. The page now has one filter row (all modes / one mode) and:
  _Getting better?_ — two single-series charts per practice day (days off skipped): share
  of right answers, and median time of right answers, with a plain-language comparison of
  the last N practice days against the N before (weighted by answers); tap a point for
  that day. _What to practice_ replaces "keys × degrees": rows are chord functions (a
  numeral of major or minor keys, across all keys), columns are string sets, because the
  shape matters more than the key; tap a cell to filter the trend to it and "Practice this"
  (drills its weakest items). Weakest items stay; "By key" becomes a short list with an
  explanation; "By string set" and "By mode" lists were folded into the map and filters.
  Trends start with this version (older answers weren't logged individually); streak and
  minutes still use the daily totals.
- **2026-11-22 — PR previews** (owner request: a user-friendly way to evaluate a PR). Every
  pull request is built and published at
  `https://shushz.github.io/fretboard-chords/pr-preview/pr-<n>/` and the link is commented on
  the PR (`.github/workflows/preview.yml`, `rossjrw/pr-preview-action`); it's removed when
  the PR closes. To host previews next to the live app, Pages now serves the `gh-pages`
  branch: `deploy.yml` publishes `main` to its root and leaves `pr-preview/` alone
  (Settings → Pages → Source: Deploy from a branch, `gh-pages`, `/`). Previews share the
  origin with the live app, so each uses its own IndexedDB database and localStorage
  prefix (the live app keeps its existing storage), has no service worker, starts with
  about two weeks of demo practice (`progress/demo.ts`, fed through the normal recording
  path), and shows a banner naming the PR with a "Reset demo data" button. The live app's
  service worker ignores `/pr-preview/` paths.

## Show answer and the session bar (fix-session-header)

- Show answer stays a "not right" attempt for spaced repetition (you didn't find it), but the
  feedback is neutral: accent color, "Answer:", the chord is strummed, no thunk.
- The session row merged into the top bar. On narrow screens (< 480 px) the plain
  "Practice" title is hidden to make room; a drill's title is kept and ellipsized.
- "End" renamed "End session" (clearer, and distinct from the progression walk's "Finish").

## The fret window in grading (fix-window-grading)

- Owner report: open Em (0-0-0) for iv in B minor, window frets 1–5, was marked "Not quite".
- Fret 0 counts as inside a window starting at fret 1 ("frets 1–5" = first position).
- From the tonic and Progression walk ask for a chord _near_ a shape, so they accept any
  shape within the window ± 2 frets (`NEARBY_SLACK`). Smooth ✦ = movement no larger than
  the smoothest in-window shape, so a smoother nearby shape also earns it.
- Other modes keep the window strict (it's what's being drilled), but a right chord outside
  it gets neutral feedback and the notes keep their role colors. It still counts as not
  right for review.
- Open strings still count toward the 4-fret span limit (unchanged).

## Preview link in the PR description (fix-preview-link)

- The preview action's sticky comment emailed the owner on every new PR. `comment: false`
  turns it off; a github-script step puts the link in a marked block at the top of the PR
  description instead (description edits send no notification). Idempotent; re-added on
  each push if a later edit dropped it.

## Long-term progress history (progress-history)

- Owner question: a year of an hour a day (~150–200k answers). Size and speed were fine,
  but the 20,000-answer cap meant charts only covered the last ~6 weeks.
- Raw answers: last `RAW_DAYS` = 60 days, one IndexedDB key per day (`log:YYYY-MM-DD`,
  listed in `logDays`), so a save writes only today's answers. The old single `log` key is
  migrated on load and deleted after the new keys are written.
- Older days: one rollup per day × mode × chord function: answers, right answers and the
  10/30/50/70/90 % quantiles of right-answer times (all times when ≤ 5). Medians across
  rollups use a weighted median of those samples; on a simulated year they stay within
  0.3 s of the exact daily medians, and the year takes ~400 KB.
- Rollups keep mode and chord function only (not key, inversion…): that's what the charts
  filter by. Item stats (last 10 tries per item) are unaffected.
- "All time" appears once there are more than 30 practice days; it plots weeks (Monday
  start) and compares the last 4 weeks with the first 4.
- `navigator.storage.persist()` on the first answer of a session (not in previews; same
  origin as the live app). Its result is shown in Backup & reset.
- Backup reminder: a plain line at the top of Progress (no dismissible card) when the first
  practice day is ≥ 14 days ago and there's no export in the last 30 days.

## Google Search Console (fix-search-console)

- URL-prefix property `https://shushz.github.io/fretboard-chords/`, verified with Google's
  HTML file in `public/`. Keep it: Google re-checks and drops verification if it's gone.
- It's static and only read by Google's crawler; the app sends nothing anywhere (privacy
  promise unchanged). Excluded from the service worker precache and from Prettier.

## Search and link previews (fix-seo)

- All static text in `index.html`; nothing is fetched by the app (offline/privacy rules hold).
  `og-image.png` and `sitemap.xml` are excluded from the service worker precache.
- The description for crawlers is a `<noscript>` block, not visible text replaced by the app:
  that would flash on every launch. Googlebot renders the app anyway; the block also helps
  the rare no-JS visitor.
- No `robots.txt`: crawlers only read it at the domain root (shushz.github.io/robots.txt),
  which belongs to a different repository and is absent (everything allowed).
- Canonical link → live app; PR previews add `noindex` at build time.
- `og-image.png` was composed from the README find-the-chord screenshot; regenerate it if
  the app's look changes a lot.

## American spelling, no "drill" (fix-wording-us)

- Owner's choice: American English everywhere (UI, help, docs, comments): practice (noun
  and verb), color, labeled, neighboring, summarize, gray, center, behavior, toward.
- "Drill" read as jargon/intense and was inconsistent with "Practice this". UI uses
  "practice"; Home/install tagline: "Learn the chords of every key on the guitar neck: their
  shapes, what each string plays, and how they connect. Works offline." Internal code names
  (`drill*`, `pendingDrill`) are unchanged.
- No stored data keys contained these words, so nothing saved is affected.

## Critique pass 2 fixes (fix-critique-findings)

- Session counter "3/20" (no spaces; the progression walk drops "chords", its strip shows
  them) so "End session" fits on one line at 360 px.
- Side column only in landscape (compact phones, or ≥ 700 px wide and wider than tall):
  portrait tablets get the stacked layout with a full-width board.
- Line charts capped at 480 px wide: the SVG scales its text with its width.
- Show answer in the progression strip gets a neutral (accent-tint) step, like its
  feedback; the end-of-progression count only counts right answers.
- Wording: no "voicing", "diatonic" or "spaced repetition" on the main screens; Progress
  map column for Name the chord is "Names only"; percentages written "68%".

## Root anchor redesign (fix-root-anchor)

- Owner report: whatever "Root anchor" was set to, the faded root still showed after
  answering. Cause: it showed when _either_ the preference or the session said Ghost, and
  the preference defaulted to Ghost.
- Owner's direction: it's a hint, so it lives in Labels & hints; the strings should be
  automatic. Now `fretboard.rootHint`: never / after (default) / during. Strings: the
  nearest root on each of 6 and 5 that lies below the string set and within window ± 2
  (`ANCHOR_STRINGS`); this replaces the "Anchor string" preference, so CLAUDE.md no
  longer lists anchors as a preference example.
- "Required" is the Find the chord anchored variant: a setup switch (`tapRoot`, default
  from a hidden `practice.tapRoot`). The hint isn't shown before answering while it's on.
- Migration: stored `anchor` off → never; ghost → after; required → after + tapRoot.
  Saved setups with `anchor: 'required'` load with tapRoot on.

## Session title on narrow screens (fix-session-title-portrait)

- Below 480 px the top bar in a session shows only Back, the counter, End session, sound
  and Preferences. A review/drill title ("Review", "Weak spots", "iv") moves to the
  existing line under the bar, before the item. Wider screens are unchanged.

## Reviews that actually clear (fix-review-due)

- Owner report: the due count never reached 0 after a perfect review, and the same items
  kept coming back. A simulation (`src/exercises/review.test.ts`) over every mode, with
  practice in random windows, found the review question recorded a _different_ item for
  12–100 % of items: progression steps (drilled as Find the chord, recorded as `find`),
  and items whose shape (inversion, anchor string, moving note) doesn't exist in the
  default window the review used.
- Fixes: ItemStats remembers the last attempt's window; `reviewConfig` asks the item there
  (or, for stats saved before, the nearest window where `canAsk` finds it); `reviewWeight`
  makes only the exact item eligible (was 0.001 for others); `recordAs: 'progression'`.
- Timing: intervals 0 / 1 / 3 / 7 / 21 days (the 10-minute box made items return within
  the hour). Speed now counts: a right answer slower than the mastery time moves up but not
  past box 3, so it keeps coming back every few days until it's quick.

## Code-review fixes (fix-review-findings)

- Whole-project review found 9 issues; each fix has a test that fails without it.
- Saving: `flush` takes the dirty days before writing (and re-marks them on failure).
- Answer clock (`exercises/answerClock.ts`): pauses while Practice is hidden under an
  overlay and while the page is hidden; all runners measure with it.
- Reset one key also drops that key's raw answers; rollups (days older than 60) have no
  key and stay.
- `App` renders an empty shell until preferences have loaded (a few ms), so no screen
  builds state from defaults.
- Previews: deploy.yml's `prune-previews` job removes `pr-preview/pr-N` for closed PRs
  after each deploy (the deploy could restore a folder the preview workflow had just
  removed). The first run cleans up pr-28 … pr-42.

## Retiring items that can't be asked (fix-retire-unaskable)

- Owner report: "In E, what is vi?" kept coming back and the count stayed at 1. The due
  item was `nameChord|E|0|maj|…|forward` ("what is I?"), saved before Name the chord
  stopped asking about the tonic. With no matching candidate, the review's exact weights
  were all 0 and `weightedPick` returned the last candidate (vi), recorded under vi.
- `reviewConfig` now returns null when no window can ask the item; Practice then marks it
  `retired` (`retireItem`) and skips it. Retired items leave `dueItems` and `weakest`;
  `updateStats` clears the flag, so a preference turned back on brings them back on the
  next answer.

## Guided practice (guided-practice)

- Owner's request: an automatic, progress-based mode that adds material gradually, keeps
  testing old material without drowning the new, with a simple progress measure. Owner's
  refinements: From the tonic before Find the chord (the tonic is a hint); organize by the
  tonic's inversion and string set rather than key; drop the role hints after Name the
  tones.
- Progress is measured per target across keys from the answer log (item stats are per key
  and would rarely reach enough answers with random keys). Passing a step is persisted
  (IndexedDB `guided`, included in backups) so forgetting doesn't move the learner back;
  reviews handle forgetting.
- Thresholds: 4 of the last 5 right, median ≤ 6 s (9 s labeling): looser than the 90 % / 3 s
  mastery rule, which stays as the long-term goal on Progress.
- Mix 60/25/15 with a 5-question new block first; new drops to 40 % when still-solid < 75 %.
- New config options used by guided practice and also available to other code:
  `PracticeConfig.inversion` (tonic shape / find target / label shape) and `givenRoles`.
  Find the chord in one inversion records that inversion in its item.

## Guided practice covers every mode (guided-full)

- Owner chose to merge the first path and then add all seven missing pieces. Order per
  string set: tonic steps → next/previous shape → name tones (label, tap) → quality switch
  → no hints → find by inversion → progression → optional challenges. Name the chord once
  per key mode, early. Then 4–6 (short block), rare chords, minor keys (shorter per set),
  sevenths (drop-2 on 2–5 and 1–4; shells left to manual practice since they depend on a
  preference).
- Questions use target-only weights (`targetWeight`) and `guidedConfig` checks up to 12
  random key/shape picks so the question can produce its target (e.g. the top shape has no
  next shape up).
- Tempo-mode progression answers are recorded with variant `tempo` (their own item), so
  the tempo challenge measures answers in time; reviews of them record the same variant.
- Optional steps: `GuidedState.skipped`; skipped steps don't feed reviews or checks.
- New steps inserted earlier in the path send someone who passed later steps back to the
  first new step (the passed ones stay passed).

## Guided warm-up (guided-warmup)

- Owner's idea ("starting with a reminder"): the day's first session opens with 4 warm-up
  questions, chosen like reviews (recent misses, time since last asked), before the new
  block. "First of the day" = no answers yet today in any mode (practice elsewhere counts
  as warming up). No warm-up until something has been learned.

## Reviews by question type + daily cap (review-by-type)

- Owner report: 215 items in Review due items after some guided practice. Cause: guided
  asks in random keys, reviews were per key, so one question type spread over up to 12
  items; a simulated week gave 190 due items vs 42 question types.
- Families (`progress/families.ts`): the item with the key replaced by `@major` /
  `@minor`. Not stored: rebuilt on load by replaying the answer log, falling back to the
  latest per-key item stats for types with no logged answers; retired when all items are.
  Reviews and drills of a family pick a random key (`drillConfig`), trying a few keys
  before calling it unaskable.
- Daily cap = session length (20 if timed); counted in IndexedDB `reviewsToday`. Order:
  last answer wrong (most recent first), then most overdue.
- Per-key stats stay for mastery, the What-to-practice map and Practice's weighting.

## Critique pass 3 + tap zone (fix-critique-3)

- Mastery on Progress counts question types (families), matching reviews and the weakest
  list.
- Guided reviews and warm-ups weight targets whose question type is due ×4 (DUE_WEIGHT),
  so the two review systems work together.
- Repeats: the previous target gets weight 0.25 instead of being excluded.
- Tap zone (owner report: a slip outside the window registered even with "allow one note
  outside" off): TapQuestion ignores taps on required strings outside window ± 0 (± 1 with
  allowOutside; ± 2 for nearby modes and anchor strings) and shows a note. This replaces
  the "Right chord, but outside frets…" message in Find the chord (such taps no longer
  register); it remains for From the tonic / Progression walk beyond their 2-fret margin.

## Tap a chord tone help; visible accidentals (tap-tone-help)

- Owner: tapping a chord tone has to be worked out (key → chord → tone → string), unlike
  the recall steps, and 6 s was too short; accidentals were easy to miss (E♭ vs E).
- Key-root reference: `practice.tapKeyRoot` (on): the key's tonic on the asked string,
  faded and named; the board widens to show the nearest one.
- Guided solid time for tapping a tone: 10 s (12 s with sevenths).
- `ui/accidentals.tsx` wraps ♯ ♭ 𝄪 𝄫 in key/chord names (prompts, all feedback, Name the
  chord options, explorer heading) in `.acc`: its own color token `--acc` (magenta, chosen
  apart from the role colors and the blue accent), bold, 1.12em.

## Key-root hint off the asked string (tap-root-bass)

- Owner: show the hinted root preferably on a string other than the asked one, strings 6,
  5, 4 first, others as a fallback.
- `keyRootHint` (tones/logic.ts): on strings 6, 5, 4 (not the asked string), the key root
  nearest the window if within 2 frets of it (nearest wins, ties to the lower string); else
  the same on 3, 2, 1; else on the asked string, nearest the window. One faded root shown;
  the board widens to include it.

## Root still needed (fix-root-tap-nudge)

- Owner report: on the guided "tap the root too" step, tapping the chord seemed to do
  nothing. The answer waits for the root on 6/5 as well; nothing said so after the chord.
- `TapQuestion.stillNeeded(taps)`: replaces the hint line while something is still needed
  (bold, live region). Find uses it once the chord strings are in and the root isn't.
- Hint reworded to "Tap the chord on 2–4 and its root on string 5" (any order already worked).

## Root string lane (fix-root-string-highlight)

- Owner: highlight the root string lightly so the anchored question is obviously different.
- `Fretboard.lane`: one string over the frets where the root counts (window ± 2), partly
  undimmed and outlined with a thinner dotted line than the region's dashes.

## Root on 6/5 in reach of the shape (fix-anchor-reach)

- Owner: ii in C, triad at frets 14–15 with the root at 10 on string 6: "technically
  correct, nobody would play it like that". The root only had to be within the window ± 2.
- Reuse `fretboard.maxSpan` (default 4) rather than a new preference: root + triad is one
  grip, held to the same span as a shape. Open strings need no finger and don't count.
- Anchored questions only keep the shapes that can take such a root (on a miss, only
  playable grips are revealed); a root must also suit the tapped shape; hints after
  answering and the explorer use the same rule.

## Previous question per mode (fix-mixed-previous)

- Owner report: an empty question in guided practice, twice. Reproduced by an automated
  walkthrough at step 16: `TypeError: Cannot read properties of undefined (reading
'degree')` in `generateFindQuestion`. Practice kept one "previous question" for all
  modes; after a progression question, Find read `previous.chord.degree` from it.
- Practice now keeps one slot per mode (`exercises/previous.ts`), so each generator only
  sees its own question type. Guided practice and reviews are the sessions that mix modes.

## Page height: svh, not dvh (fix-guided-scroll)

- Owner: in portrait, entering guided practice left the page slightly scrollable although
  everything fit; rotating there and back fixed it.
- Likely cause: `min-height: 100dvh` on body and `.app`. With the browser toolbar hidden
  (after scrolling Home), the next screen got the larger height; when the toolbar came
  back, the page was a toolbar taller than the screen until a rotation recomputed it.
- Now `100svh` (smallest viewport, toolbar shown), with `100vh` as a fallback: the page can
  never be taller than the screen because of the toolbar; the background fills any gap.
- Not reproducible in Playwright (no collapsing toolbar); verify on a phone via the preview.

## Root on 6/5 always on screen (fix-anchor-visible)

- Owner: a review asked IV of A on 2–4 with the root on 6, the board showing frets 3–9; the
  only D on string 6 is at 10 (window 4–8 + 2). Guided windows sit around a shape, so it
  hadn't shown up there; reviews reuse the remembered window.
- The board's view is the window widened to the root frets that count
  (`windowIncluding`, also used for the key-root hint in Tap a chord tone). At most 2 frets
  wider, so it still fits a phone without scrolling.

## Tempo mode: the first chord is untimed (fix-tempo-first-untimed)

- Owner: in time, the first chord is far harder than the rest, especially when it isn't I.
- Steps to answer: the first chord = read key, string set and frets, get your bearings,
  work out the chord, find a shape. Each later chord = work out the next chord, move from
  the shape held. Only the first has the orientation step.
- Considered: show I faded (owner: an easy mode); an untimed orientation phase before the
  progression (a progression starting on I would then be nearly free). Chosen: the first
  chord untimed (`isTimedStep`), recorded without the `tempo` variant, so timed answers all
  measure the same thing and every progression's timed part is comparable.
- Guided "in time" targets use progressions with the target chord after the first.
