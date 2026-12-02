import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Acc } from '../../ui/accidentals';
import { clockNow } from '../answerClock';
import { feedback } from '../../audio/engine';
import { chordNumeral, chordSymbol } from '../../theory/chords';
import { formatKey } from '../../theory/keys';
import { enumerateVoicings } from '../../fretboard/voicings';
import { numeralOptions, symbolOptions } from '../../prefs/model';
import { FeedbackBar } from '../../ui/Feedback';
import { Segmented } from '../../ui/controls';
import { chordToneName } from '../../ui/markers';
import type { PracticeConfig } from '../config';
import type { RunnerProps } from '../types';
import {
  type NameChordQuestion,
  generateNameChordQuestion,
  nameChordDirections,
  nameChordItem,
  ordinal,
} from './logic';

export function NameChordRunner(props: RunnerProps) {
  const { config, prefs: p } = props;
  const q = useMemo<NameChordQuestion | null>(
    () =>
      generateNameChordQuestion(config, {
        harmony: p.harmony,
        symbol: symbolOptions(p),
        numeral: numeralOptions(p),
        rand: Math.random,
        itemWeight: props.itemWeight,
        previous: props.prev.current,
      }),
    [],
  );
  const started = useRef(clockNow());
  const [picked, setPicked] = useState<string | null>(null);
  useEffect(() => {
    if (!q) props.onImpossible();
    else props.prev.current = q;
  }, []);
  if (!q) return null;
  const keyName = formatKey(q.chord.key);
  const numeral = chordNumeral(q.chord, numeralOptions(p));
  const symbol = chordSymbol(q.chord, symbolOptions(p));

  const pick = (o: string) => {
    if (picked) return;
    setPicked(o);
    const ok = o === q.answer;
    const v =
      enumerateVoicings(q.chord, q.chord.tones.length > 3 ? '2-5' : '2-4', {
        maxFret: p.fretboard.fretRange,
        maxSpan: p.fretboard.maxSpan,
      }).find((x) => x.position >= config.window.start) ?? null;
    feedback(ok, v ? v.notes.map((n) => n.midi) : []);
    props.onGraded([
      {
        item: nameChordItem(q),
        correct: ok,
        timeMs: clockNow() - started.current,
        at: Date.now(),
        sevenths: config.sevenths,
      },
    ]);
  };

  return (
    <div class="runner">
      <div class="prompt">
        <div class="prompt-main">
          <Acc>
            {q.direction === 'forward' ? (
              <>
                In {keyName}, what is {numeral}?
              </>
            ) : q.direction === 'degree' ? (
              <>
                In {keyName}, what chord is on the {ordinal(q.chord.degree)} degree?
              </>
            ) : (
              <>
                {symbol} is which degree in {keyName}?
              </>
            )}
          </Acc>
        </div>
      </div>
      <div class="choices" role="group" aria-label="Answers">
        {q.options.map((o) => (
          <button
            type="button"
            key={o}
            class={`choice${picked ? (o === q.answer ? ' right' : o === picked ? ' wrong' : ' dim') : ''}`}
            disabled={!!picked}
            onClick={() => pick(o)}
          >
            <Acc>{o}</Acc>
          </button>
        ))}
      </div>
      {picked && (
        <FeedbackBar state={picked === q.answer ? 'correct' : 'wrong'} onNext={props.onNext}>
          <strong>{picked === q.answer ? '✓ Correct' : '✕ Not quite'}</strong>{' '}
          <span>
            {q.direction === 'degree' && <>{ordinal(q.chord.degree)} degree = </>}
            {numeral} in {keyName} = {symbol} ({chordToneName(q.chord, p)})
          </span>
        </FeedbackBar>
      )}
    </div>
  );
}

export function NameChordSetup(props: {
  config: PracticeConfig;
  onChange: (c: PracticeConfig) => void;
}) {
  const d = nameChordDirections(props.config);
  const v = d.length === 1 ? d[0] : 'mix';
  return (
    <Segmented
      label="Question type"
      value={v}
      options={[
        { value: 'forward', label: 'Numeral → chord' },
        { value: 'degree', label: 'Scale degree → chord' },
        { value: 'reverse', label: 'Chord → numeral' },
        { value: 'mix', label: 'Mix' },
      ]}
      onChange={(variant) => props.onChange({ ...props.config, variant })}
    />
  );
}
