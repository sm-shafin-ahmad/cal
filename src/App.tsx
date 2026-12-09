import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronRight,
  FastForward,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Search,
  SkipBack,
  SkipForward,
  Sun,
  X,
  Zap,
} from 'lucide-react';
import { CasioCalculator } from './components/CasioCalculator';
import { CustomHackRunner } from './components/CustomHackRunner';
import { McqPractice } from './components/McqPractice';
import { CHAPTERS, type ChapterId, HACKS, type HackExample, type HackItem } from './data/ictHacks';
import { type SimStep } from './data/keyHelpers';
import {
  type CalcState,
  createInitialState,
  type KeyId,
  pressKey,
  runSequence,
} from './engine/casioEngine';

interface PlaybackSession {
  title: string;
  steps: SimStep[];
  cursor: number;
  postNote?: string;
  playing: boolean;
}

interface HackListProps {
  hacks: HackItem[];
  searchQuery: string;
  onSimulate: (title: string, steps: SimStep[], postNote?: string, instant?: boolean) => void;
}

const HackList = React.memo<HackListProps>(({ hacks, searchQuery, onSimulate }) => {
  const handleCustomSimulate = useCallback(
    (title: string, steps: SimStep[], postNote?: string) => onSimulate(title, steps, postNote, false),
    [onSimulate]
  );

  if (hacks.length === 0) {
    return (
      <div className="rounded-2xl surface-card p-8 text-center text-[var(--text-muted)] text-sm animate-card-enter">
        আপনার খোঁজা "{searchQuery}" অনুযায়ী কোনো হ্যাক পাওয়া যায়নি।
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {hacks.map((hack) => {
        const ch = CHAPTERS.find((c) => c.id === hack.chapterId);
        return (
          <section
            key={hack.id}
            className="rounded-2xl surface-card hack-card-perf p-4 sm:p-5 space-y-4 animate-card-enter"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-bold surface-chip text-[var(--text-sub)]">
                  {ch?.shortName}
                </span>
                <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-mono font-semibold surface-inset text-[var(--text-accent)]">
                  {hack.modeBadge}
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[var(--text-main)]">{hack.title}</h3>
            </div>

            <p className="text-sm text-[var(--text-sub)] leading-relaxed">{hack.summary}</p>

            <div className="rounded-2xl surface-inset p-3.5 space-y-1.5">
              <div className="text-xs font-bold text-[var(--text-accent)] mb-1">ক্যালকুলেটরে করার নিয়ম:</div>
              {hack.howItWorks.map((line, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-[var(--text-sub)] leading-relaxed">
                  <ChevronRight className="w-3.5 h-3.5 text-[var(--text-accent)] shrink-0 mt-0.5" />
                  <span>{line}</span>
                </div>
              ))}
            </div>

            {hack.warning && (
              <div
                className="flex items-start gap-2 rounded-2xl px-3.5 py-2.5 text-xs text-[var(--text-accent-soft)] leading-relaxed"
                style={{ backgroundColor: 'var(--bg-warn)' }}
              >
                <AlertTriangle className="w-4 h-4 text-[var(--text-accent)] shrink-0 mt-0.5" />
                <span>{hack.warning}</span>
              </div>
            )}

            <div className="space-y-3">
              <div className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
                বইয়ের উদাহরণ ও ক্লাস প্র্যাকটিস ({hack.examples.length}টি)
              </div>
              {hack.examples.map((ex: HackExample) => (
                <div key={ex.id} className="rounded-2xl surface-inset p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[var(--text-accent)]">{ex.source}</span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--text-success)]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      উত্তর: <span className="font-mono">{ex.humanAnswer}</span>
                    </span>
                  </div>

                  <div className="text-sm font-medium text-[var(--text-main)]">{ex.problem}</div>

                  <div className="flex flex-wrap items-center gap-1">
                    {ex.steps.map((st, sIdx) => (
                      <span
                        key={sIdx}
                        className="px-1.5 py-0.5 rounded-md surface-chip font-mono text-[10px] text-[var(--text-sub)]"
                      >
                        {st.label}
                      </span>
                    ))}
                  </div>

                  {ex.postNote && (
                    <div className="text-[11px] text-[var(--text-muted)] italic">{ex.postNote}</div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => onSimulate(`${ex.source}`, ex.steps, ex.postNote, false)}
                      className="inline-flex items-center gap-1.5 rounded-xl caramel-btn text-[#1b0e06] font-bold text-xs px-3 py-1.5 cursor-pointer active:scale-[0.97] shadow-sm"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      ধাপে ধাপে সিমুলেট করো
                    </button>
                    <button
                      type="button"
                      onClick={() => onSimulate(`${ex.source}`, ex.steps, ex.postNote, true)}
                      className="inline-flex items-center gap-1.5 rounded-xl surface-chip hover:opacity-85 text-[var(--text-main)] font-semibold text-xs px-3 py-1.5 cursor-pointer transition-opacity active:scale-[0.98]"
                    >
                      <FastForward className="w-3.5 h-3.5" />
                      একসাথে রেজাল্ট দেখো
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {hack.generatorKind && (
              <CustomHackRunner kind={hack.generatorKind} onSimulate={handleCustomSimulate} />
            )}
          </section>
        );
      })}
    </div>
  );
});

export function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem('ict-calc-theme');
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [selectedChapter, setSelectedChapter] = useState<ChapterId | 'ALL'>('ALL');
  const [activeTab, setActiveTab] = useState<'hacks' | 'mcq'>('hacks');
  const [searchQuery, setSearchQuery] = useState('');
  const [calcState, setCalcState] = useState<CalcState>(() => createInitialState());
  const [lastPressedKey, setLastPressedKey] = useState<KeyId | null>(null);
  const [speedMs, setSpeedMs] = useState<number>(300);
  const [playback, setPlayback] = useState<PlaybackSession | null>(null);
  const [showMobileCalc, setShowMobileCalc] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('ict-calc-theme', theme);
    } catch {
      // ignore storage failure
    }
  }, [theme]);

  // Snappy playback timer
  useEffect(() => {
    if (!playback || !playback.playing || playback.cursor >= playback.steps.length) return;

    const timer = window.setTimeout(() => {
      const step = playback.steps[playback.cursor];
      setCalcState((prev) => pressKey(prev, step.key));
      setLastPressedKey(step.key);
      setPlayback((prev) => {
        if (!prev) return null;
        const nextCursor = prev.cursor + 1;
        return {
          ...prev,
          cursor: nextCursor,
          playing: nextCursor < prev.steps.length,
        };
      });
    }, speedMs);

    return () => window.clearTimeout(timer);
  }, [playback, speedMs]);

  const selectChapter = (id: ChapterId | 'ALL') => {
    setSelectedChapter(id);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleManualKey = useCallback((key: KeyId) => {
    setPlayback((p) => (p ? { ...p, playing: false } : null));
    setLastPressedKey(key);
    setCalcState((prev) => pressKey(prev, key));
  }, []);

  // Desktop keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const keyMap: Record<string, KeyId> = {
        '0': '0',
        '1': '1',
        '2': '2',
        '3': '3',
        '4': '4',
        '5': '5',
        '6': '6',
        '7': '7',
        '8': '8',
        '9': '9',
        '.': 'DOT',
        '+': 'ADD',
        '-': 'SUB',
        '*': 'MUL',
        '/': 'DIV',
        '(': 'LPAREN',
        ')': 'RPAREN',
        Enter: 'EQ',
        '=': 'EQ',
        Backspace: 'DEL',
        Escape: 'AC',
      };
      const mapped = keyMap[e.key];
      if (mapped) {
        e.preventDefault();
        handleManualKey(mapped);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleManualKey]);

  const startSimulation = useCallback(
    (title: string, steps: SimStep[], postNote?: string, instant = false) => {
      const fresh = createInitialState();
      if (instant) {
        const finalState = runSequence(
          steps.map((s) => s.key),
          fresh
        );
        setCalcState(finalState);
        setLastPressedKey(steps[steps.length - 1]?.key ?? null);
        setPlayback({
          title,
          steps,
          cursor: steps.length,
          postNote,
          playing: false,
        });
      } else {
        setCalcState(fresh);
        setLastPressedKey(null);
        setPlayback({
          title,
          steps,
          cursor: 0,
          postNote,
          playing: true,
        });
      }

      if (window.innerWidth < 1024) {
        setShowMobileCalc(true);
      }
    },
    []
  );

  const handleMcqSimulate = useCallback(
    (title: string, steps: SimStep[], note?: string) => startSimulation(title, steps, note, false),
    [startSimulation]
  );

  const stepForward = () => {
    if (!playback || playback.cursor >= playback.steps.length) return;
    const step = playback.steps[playback.cursor];
    setCalcState((prev) => pressKey(prev, step.key));
    setLastPressedKey(step.key);
    setPlayback({ ...playback, cursor: playback.cursor + 1, playing: false });
  };

  const stepBackward = () => {
    if (!playback || playback.cursor <= 0) return;
    const target = playback.cursor - 1;
    const rebuilt = runSequence(playback.steps.slice(0, target).map((s) => s.key));
    setCalcState(rebuilt);
    setLastPressedKey(target > 0 ? playback.steps[target - 1].key : null);
    setPlayback({ ...playback, cursor: target, playing: false });
  };

  const jumpToEnd = () => {
    if (!playback) return;
    const rebuilt = runSequence(playback.steps.map((s) => s.key));
    setCalcState(rebuilt);
    setLastPressedKey(playback.steps[playback.steps.length - 1]?.key ?? null);
    setPlayback({ ...playback, cursor: playback.steps.length, playing: false });
  };

  const restartPlayback = () => {
    if (!playback) return;
    setCalcState(createInitialState());
    setLastPressedKey(null);
    setPlayback({ ...playback, cursor: 0, playing: true });
  };

  const filteredHacks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return HACKS.filter((h) => {
      if (selectedChapter !== 'ALL' && h.chapterId !== selectedChapter) return false;
      if (!q) return true;
      const blob = [
        h.title,
        h.summary,
        ...h.howItWorks,
        ...h.examples.map((e) => `${e.source} ${e.problem} ${e.humanAnswer}`),
      ]
        .join(' ')
        .toLowerCase();
      return blob.includes(q);
    });
  }, [selectedChapter, searchQuery]);

  const highlightedKey: KeyId | null =
    playback && playback.cursor < playback.steps.length ? playback.steps[playback.cursor].key : null;

  const currentStepInfo =
    playback && playback.cursor < playback.steps.length
      ? playback.steps[playback.cursor]
      : playback && playback.cursor > 0
      ? playback.steps[playback.cursor - 1]
      : null;

  const progressPct = playback ? Math.round((playback.cursor / Math.max(1, playback.steps.length)) * 100) : 0;

  const renderCalculatorWorkbench = () => (
    <div className="space-y-3">
      {playback && (
        <div className="rounded-2xl surface-card p-3.5 space-y-2.5 animate-card-enter">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-accent)]">
                লাইভ হ্যাক সিমুলেশন ({playback.cursor}/{playback.steps.length} ধাপ)
              </div>
              <div className="text-xs font-semibold text-[var(--text-main)] mt-0.5">{playback.title}</div>
            </div>
            <button
              type="button"
              onClick={() => {
                setPlayback(null);
                setCalcState(createInitialState());
                setLastPressedKey(null);
              }}
              className="text-[11px] text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
            >
              বন্ধ
            </button>
          </div>

          <div className="w-full h-1.5 rounded-full surface-inset overflow-hidden">
            <div
              className="h-full caramel-btn transition-[width] duration-150 ease-out rounded-full"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {currentStepInfo && (
            <div className="rounded-xl surface-inset px-3 py-2 text-xs text-[var(--text-sub)]">
              {playback.cursor < playback.steps.length ? (
                <>
                  পরবর্তী বাটন:{' '}
                  <span className="font-mono font-bold text-[var(--text-accent)]">{currentStepInfo.label}</span>
                  {currentStepInfo.note ? ` — ${currentStepInfo.note}` : ''}
                </>
              ) : (
                <span className="text-[var(--text-success)] font-semibold">
                  সিমুলেশন সম্পন্ন! {playback.postNote ?? 'ক্যালকুলেটর স্ক্রিনে উত্তর দেখো।'}
                </span>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={restartPlayback}
                title="আবার শুরু করো"
                className="p-1.5 rounded-lg surface-chip hover:opacity-85 text-[var(--text-main)] cursor-pointer active:scale-95"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={stepBackward}
                disabled={playback.cursor <= 0}
                title="আগের ধাপ"
                className="p-1.5 rounded-lg surface-chip hover:opacity-85 disabled:opacity-40 text-[var(--text-main)] cursor-pointer active:scale-95"
              >
                <SkipBack className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  playback.cursor >= playback.steps.length
                    ? restartPlayback()
                    : setPlayback({ ...playback, playing: !playback.playing })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg caramel-btn text-[#1b0e06] font-bold text-xs cursor-pointer active:scale-95"
              >
                {playback.playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                {playback.playing ? 'থামাও' : playback.cursor >= playback.steps.length ? 'পুনরায়' : 'চালাও'}
              </button>
              <button
                type="button"
                onClick={stepForward}
                disabled={playback.cursor >= playback.steps.length}
                title="পরের ধাপ"
                className="p-1.5 rounded-lg surface-chip hover:opacity-85 disabled:opacity-40 text-[var(--text-main)] cursor-pointer active:scale-95"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={jumpToEnd}
                disabled={playback.cursor >= playback.steps.length}
                title="সরাসরি ফলাফল"
                className="p-1.5 rounded-lg surface-chip hover:opacity-85 disabled:opacity-40 text-[var(--text-main)] cursor-pointer active:scale-95"
              >
                <FastForward className="w-3.5 h-3.5" />
              </button>
            </div>

            <select
              value={speedMs}
              onChange={(e) => setSpeedMs(Number(e.target.value))}
              className="surface-inset rounded-lg px-2 py-1 text-[11px] text-[var(--text-sub)] focus:outline-none"
            >
              <option value={550}>ধীর গতি</option>
              <option value={300}>স্বাভাবিক</option>
              <option value={150}>দ্রুত</option>
            </select>
          </div>

          <div className="flex flex-wrap gap-1 pt-0.5 max-h-20 overflow-y-auto no-scrollbar">
            {playback.steps.map((st, idx) => {
              const done = idx < playback.cursor;
              const active = idx === playback.cursor;
              return (
                <span
                  key={idx}
                  className={`px-1.5 py-0.5 rounded-md font-mono text-[10px] ${
                    active
                      ? 'bg-amber-400 text-[#1b0e06] font-bold shadow-sm'
                      : done
                      ? 'bg-emerald-500/20 text-[var(--text-success)] font-medium'
                      : 'surface-inset text-[var(--text-muted)]'
                  }`}
                >
                  {st.label}
                </span>
              );
            })}
          </div>
        </div>
      )}

      <CasioCalculator
        state={calcState}
        onKey={handleManualKey}
        highlightedKey={highlightedKey}
        lastPressedKey={lastPressedKey}
        theme={theme}
      />

      <div className="max-w-[355px] mx-auto flex items-center justify-between gap-2 text-xs text-[var(--text-muted)] px-1">
        <button
          type="button"
          onClick={() => {
            setPlayback(null);
            setCalcState(createInitialState());
            setLastPressedKey(null);
          }}
          className="inline-flex items-center gap-1 hover:text-[var(--text-main)] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          রিসেট (COMP)
        </button>
        <button
          type="button"
          onClick={() => {
            setPlayback(null);
            setCalcState(runSequence(['MODE', '4']));
            setLastPressedKey('4');
          }}
          className="text-[var(--text-accent)] hover:opacity-80 font-semibold cursor-pointer"
        >
          দ্রুত BASE-N মোডে যাও
        </button>
      </div>
    </div>
  );

  return (
    <div
      data-theme={theme}
      className={`min-h-screen relative overflow-x-clip ${
        theme === 'dark' ? 'theme-dark' : 'theme-light'
      }`}
    >
      {/* Fast Zero-Blur Sticky Header */}
      <header className="sticky top-0 z-30 surface-header">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 sm:py-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl caramel-btn text-[#1b0e06] flex items-center justify-center shadow-md shrink-0">
              <Calculator className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-xl font-bold tracking-tight text-[var(--text-main)] truncate">
                  HSC ICT Calculator Hacks
                </h1>
                <span className="hidden md:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold surface-chip text-[var(--text-accent)]">
                  Casio fx-991ES Plus
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-[var(--text-muted)] truncate">
                মাহবুবুর রহমান বইয়ের অধ্যায়ভিত্তিক ক্যালকুলেটর হ্যাকস ও সিমুলেটর
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-60">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="হ্যাক খুঁজুন (যেমন: পরিপূরক, ভগ্নাংশ)..."
                className="w-full pl-9 pr-3 py-1.5 rounded-xl surface-inset text-xs text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-amber-500/60"
              />
            </div>

            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              data-testid="theme-toggle"
              title={theme === 'dark' ? 'ক্রিম-হোয়াইট মোডে যাও' : 'ডার্ক চকলেট মোডে যাও'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl surface-chip text-xs font-semibold text-[var(--text-main)] hover:opacity-85 cursor-pointer active:scale-95 shrink-0"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">ক্রিম মোড</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#7c3f18]" />
                  <span className="hidden sm:inline">চকলেট মোড</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Navigation */}
        <div className="max-w-7xl mx-auto px-3 sm:px-4 pb-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0">
            <button
              type="button"
              onClick={() => selectChapter('ALL')}
              className={`shrink-0 px-3 py-1 rounded-xl text-xs font-semibold cursor-pointer ${
                selectedChapter === 'ALL'
                  ? 'caramel-btn text-[#1b0e06] shadow-sm'
                  : 'surface-chip text-[var(--text-sub)] hover:opacity-85'
              }`}
            >
              সব অধ্যায় ({HACKS.length})
            </button>
            {CHAPTERS.map((ch) => {
              const count = HACKS.filter((h) => h.chapterId === ch.id).length;
              const active = selectedChapter === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => selectChapter(ch.id)}
                  className={`shrink-0 px-3 py-1 rounded-xl text-xs font-semibold cursor-pointer ${
                    active
                      ? 'caramel-btn text-[#1b0e06] shadow-sm'
                      : 'surface-chip text-[var(--text-sub)] hover:opacity-85'
                  }`}
                >
                  {ch.shortName} ({count})
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 surface-inset p-1 rounded-xl self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab('hacks')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                activeTab === 'hacks'
                  ? 'surface-card text-[var(--text-accent)] shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              অধ্যায়ভিত্তিক হ্যাকস
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('mcq')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                activeTab === 'mcq'
                  ? 'surface-card text-[var(--text-accent)] shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              বই MCQ প্র্যাকটিস
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Grid */}
      <main className="relative z-10 max-w-7xl mx-auto px-3 sm:px-4 py-5 sm:py-6 pb-24 lg:pb-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 xl:col-span-8 space-y-5">
          {selectedChapter !== 'ALL' && (
            <div key={selectedChapter} className="rounded-2xl surface-card p-4 animate-card-enter">
              {(() => {
                const ch = CHAPTERS.find((c) => c.id === selectedChapter)!;
                return (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[var(--text-accent)]">{ch.shortName}</span>
                      <span className="text-xs text-[var(--text-muted)]">{ch.bookRef}</span>
                    </div>
                    <h2 className="text-base sm:text-lg font-bold text-[var(--text-main)] mt-1">{ch.title}</h2>
                    <p className="text-xs text-[var(--text-sub)] mt-1 leading-relaxed">{ch.description}</p>
                  </>
                );
              })()}
            </div>
          )}

          {activeTab === 'mcq' ? (
            <McqPractice selectedChapter={selectedChapter} onSimulate={handleMcqSimulate} />
          ) : (
            <HackList hacks={filteredHacks} searchQuery={searchQuery} onSimulate={startSimulation} />
          )}
        </div>

        {/* Desktop Sticky Calculator Column */}
        <aside className="hidden lg:block lg:col-span-5 xl:col-span-4 lg:sticky lg:top-28">
          {renderCalculatorWorkbench()}
        </aside>
      </main>

      {/* Mobile Floating Calculator Launch Pill */}
      {!showMobileCalc && (
        <button
          type="button"
          onClick={() => setShowMobileCalc(true)}
          data-testid="mobile-calc-fab"
          className="lg:hidden fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full caramel-btn text-[#1b0e06] font-bold text-xs shadow-xl cursor-pointer active:scale-95"
        >
          <Calculator className="w-4 h-4" />
          ক্যালকুলেটর দেখো
        </button>
      )}

      {/* Mobile Slide-Up Calculator Drawer */}
      {showMobileCalc && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end bg-black/60"
          data-testid="mobile-calc-drawer"
        >
          <div className="flex-1" onClick={() => setShowMobileCalc(false)} />
          <div
            className="rounded-t-3xl px-3 pt-3 pb-5 max-h-[92vh] overflow-y-auto animate-sheet-up shadow-2xl"
            style={{ backgroundColor: 'var(--bg-page)' }}
          >
            <div className="max-w-[355px] mx-auto flex items-center justify-between mb-2.5 px-1">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span className="text-xs font-bold text-[var(--text-main)]">
                  Casio fx-991ES Plus সিমুলেটর
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowMobileCalc(false)}
                data-testid="mobile-calc-close"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg surface-chip text-xs font-semibold text-[var(--text-main)] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                বন্ধ
              </button>
            </div>
            {renderCalculatorWorkbench()}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
