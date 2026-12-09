import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, Play, XCircle } from 'lucide-react';
import { type ChapterId, CHAPTERS, MCQ_BANK, type McqQuestion } from '../data/ictHacks';
import { type SimStep } from '../data/keyHelpers';

interface McqPracticeProps {
  selectedChapter: ChapterId | 'ALL';
  onSimulate: (title: string, steps: SimStep[], postNote?: string) => void;
}

const OPTION_LETTERS = ['ক', 'খ', 'গ', 'ঘ'] as const;

export const McqPractice: React.FC<McqPracticeProps> = React.memo(({ selectedChapter, onSimulate }) => {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showHint, setShowHint] = useState<Record<string, boolean>>({});

  const filtered =
    selectedChapter === 'ALL'
      ? MCQ_BANK
      : MCQ_BANK.filter((q) => q.chapterId === selectedChapter);

  if (filtered.length === 0) {
    return (
      <div className="rounded-2xl surface-card p-6 text-center text-[var(--text-muted)] text-sm animate-card-enter">
        এই অধ্যায়ের MCQ অনুশীলন দেখতে ওপর থেকে "সব অধ্যায়" বা অধ্যায় ৩ নির্বাচন করো।
      </div>
    );
  }

  const totalAnswered = filtered.filter((q) => answers[q.id] !== undefined).length;
  const totalCorrect = filtered.filter((q) => answers[q.id] === q.correctIndex).length;

  const getChapterBadge = (id: ChapterId) => CHAPTERS.find((c) => c.id === id)?.shortName ?? id;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl surface-card px-4 py-3 animate-card-enter">
        <div>
          <h3 className="text-base font-bold text-[var(--text-main)]">বই ও বোর্ড MCQ প্র্যাকটিস (ক্যালকুলেটর দিয়ে সলভ করো)</h3>
          <p className="text-xs text-[var(--text-muted)]">ক্যালকুলেটরে নিজে চেষ্টা করো, অথবা "হ্যাক সলিউশন সিমুলেট করো" চাপো।</p>
        </div>
        <div className="text-xs font-semibold px-3 py-1.5 rounded-xl surface-inset text-[var(--text-accent)]">
          স্কোর: {totalCorrect} / {totalAnswered} (মোট {filtered.length}টি)
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((q: McqQuestion, idx: number) => {
          const picked = answers[q.id];
          const isAnswered = picked !== undefined;
          const isCorrect = picked === q.correctIndex;

          return (
            <div
              key={q.id}
              className="rounded-2xl surface-card hack-card-perf p-4 space-y-3 animate-card-enter"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="px-2.5 py-0.5 rounded-lg surface-chip text-[var(--text-accent)] font-semibold">
                  {getChapterBadge(q.chapterId)}
                </span>
                <span className="text-[var(--text-muted)]">{q.source}</span>
              </div>

              <div className="text-sm font-semibold text-[var(--text-main)]">
                {idx + 1}. {q.question}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt, oIdx) => {
                  const isPicked = picked === oIdx;
                  const isRightOpt = q.correctIndex === oIdx;
                  let cls =
                    'text-left px-3 py-2.5 rounded-xl text-xs font-mono transition-all duration-200 cursor-pointer flex items-center justify-between ';
                  if (!isAnswered) {
                    cls += 'surface-inset hover:ring-2 hover:ring-amber-400/60 text-[var(--text-main)]';
                  } else if (isRightOpt) {
                    cls += 'bg-emerald-500/15 ring-2 ring-emerald-500/80 text-[var(--text-success)] font-semibold animate-correct';
                  } else if (isPicked) {
                    cls += 'bg-rose-500/15 ring-2 ring-rose-500/80 text-[var(--text-danger)] animate-wrong';
                  } else {
                    cls += 'surface-inset opacity-50 text-[var(--text-muted)]';
                  }

                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                      className={cls}
                    >
                      <span>
                        <span className="font-sans font-bold mr-1.5">{OPTION_LETTERS[oIdx]}.</span>
                        {opt}
                      </span>
                      {isAnswered && isRightOpt && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                      {isAnswered && isPicked && !isRightOpt && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowHint((p) => ({ ...p, [q.id]: !p[q.id] }))}
                    className="inline-flex items-center gap-1 text-xs text-[var(--text-accent)] hover:opacity-80 cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    {showHint[q.id] ? 'হিন্ট লুকাও' : 'হিন্ট দেখো'}
                  </button>
                  {isAnswered && (
                    <span className={`text-xs font-semibold ${isCorrect ? 'text-[var(--text-success)]' : 'text-[var(--text-danger)]'}`}>
                      {isCorrect ? 'সঠিক উত্তর!' : `ভুল — সঠিক উত্তর ${OPTION_LETTERS[q.correctIndex]}`}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onSimulate(`MCQ সলিউশন (${q.source})`, q.steps, q.hackHint)}
                  className="inline-flex items-center gap-1.5 rounded-xl surface-chip hover:ring-2 hover:ring-amber-400/60 text-[var(--text-accent)] text-xs font-semibold px-3 py-1.5 cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  হ্যাক সলিউশন সিমুলেট করো
                </button>
              </div>

              {showHint[q.id] && (
                <div className="text-xs text-[var(--text-sub)] surface-inset rounded-xl px-3 py-2 animate-lcd-pop">
                  {q.hackHint}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
});
