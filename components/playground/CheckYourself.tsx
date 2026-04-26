'use client';

import { useState } from 'react';
import type { CheckYourselfQuestion } from '@numlab/playground';

type Props = {
  questions: CheckYourselfQuestion[];
};

type QuestionState = {
  selected: number | null;
  revealed: boolean;
};

export function CheckYourself({ questions }: Props) {
  const [states, setStates] = useState<QuestionState[]>(
    questions.map(() => ({ selected: null, revealed: false }))
  );

  function select(qIdx: number, oIdx: number) {
    setStates((prev) =>
      prev.map((s, i) => (i === qIdx ? { ...s, selected: oIdx } : s))
    );
  }

  function reveal(qIdx: number) {
    setStates((prev) =>
      prev.map((s, i) => (i === qIdx ? { ...s, revealed: true } : s))
    );
  }

  function reset(qIdx: number) {
    setStates((prev) =>
      prev.map((s, i) =>
        i === qIdx ? { selected: null, revealed: false } : s
      )
    );
  }

  return (
    <div className="check-yourself">
      {questions.map((q, qIdx) => {
        const qs = states[qIdx];
        const isCorrect =
          qs.revealed && qs.selected === q.correct;
        const isWrong =
          qs.revealed && qs.selected !== null && qs.selected !== q.correct;

        return (
          <div key={qIdx} className="cy-question">
            <p className="cy-prompt">{q.prompt}</p>
            <div className="cy-options" role="radiogroup" aria-label={q.prompt}>
              {q.options.map((opt, oIdx) => {
                let optClass = 'cy-option';
                if (qs.selected === oIdx) optClass += ' selected';
                if (qs.revealed && oIdx === q.correct) optClass += ' correct';
                if (qs.revealed && qs.selected === oIdx && oIdx !== q.correct)
                  optClass += ' wrong';

                return (
                  <button
                    key={oIdx}
                    type="button"
                    className={optClass}
                    role="radio"
                    aria-checked={qs.selected === oIdx}
                    disabled={qs.revealed}
                    onClick={() => select(qIdx, oIdx)}
                  >
                    <span className="cy-radio" aria-hidden="true" />
                    <span className="cy-option-text">{opt}</span>
                    {qs.revealed && oIdx === q.correct && (
                      <span className="cy-badge correct" aria-label="correct answer">
                        correct
                      </span>
                    )}
                    {qs.revealed &&
                      qs.selected === oIdx &&
                      oIdx !== q.correct && (
                        <span className="cy-badge wrong" aria-label="incorrect answer">
                          see answer
                        </span>
                      )}
                  </button>
                );
              })}
            </div>
            <div className="cy-actions">
              {!qs.revealed ? (
                <button
                  type="button"
                  className="cy-submit"
                  disabled={qs.selected === null}
                  onClick={() => reveal(qIdx)}
                >
                  submit
                </button>
              ) : (
                <button
                  type="button"
                  className="cy-reset"
                  onClick={() => reset(qIdx)}
                >
                  try again
                </button>
              )}
              {qs.revealed && (
                <span
                  className={`cy-result-label ${isCorrect ? 'correct' : isWrong ? 'wrong' : ''}`}
                >
                  {isCorrect ? 'correct' : 'see the correct answer above'}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
