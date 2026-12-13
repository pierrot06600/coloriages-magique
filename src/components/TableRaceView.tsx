import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Home,
  Play,
  RotateCcw,
  Timer,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { Operator } from '../game/mathEngine';
import {
  formatElapsedMs,
  generateRaceQueue,
  getRaceRecordKey,
  normalizeSelectedTables,
  type RaceQuestion,
} from '../game/raceEngine';
import { soundEngine } from '../game/soundEffects';
import { SparkleCanvas, type SparkleCanvasHandle } from './SparkleCanvas';

type RacePhase = 'setup' | 'running' | 'finished';

interface TableRaceViewProps {
  initialOperator: Operator;
  initialTables: number[];
  bestTimes: Record<string, number>;
  muted: boolean;
  onToggleMute: () => void;
  onUpdateConfig: (op: Operator, tables: number[]) => void;
  onRecordFinish: (key: string, elapsedMs: number) => void;
  onGoHome: () => void;
}

const OPERATORS: Array<{ id: Operator; label: string; symbol: string }> = [
  { id: '+', label: 'Addition', symbol: '+' },
  { id: '-', label: 'Soustraction', symbol: '−' },
  { id: '×', label: 'Multiplication', symbol: '×' },
];

const GRID_NUMBERS = Array.from({ length: 100 }, (_, i) => i + 1);

export function TableRaceView({
  initialOperator,
  initialTables,
  bestTimes,
  muted,
  onToggleMute,
  onUpdateConfig,
  onRecordFinish,
  onGoHome,
}: TableRaceViewProps) {
  const [operator, setOperator] = useState<Operator>(initialOperator);
  const [selectedTables, setSelectedTables] = useState<number[]>(() =>
    normalizeSelectedTables(initialTables)
  );
  const [racePhase, setRacePhase] = useState<RacePhase>('setup');
  const [queue, setQueue] = useState<RaceQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answeredCells, setAnsweredCells] = useState<Record<number, number>>({});
  const [wrongCell, setWrongCell] = useState<number | null>(null);
  const [errorsCount, setErrorsCount] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isNewRecord, setIsNewRecord] = useState(false);

  const startTimeRef = useRef<number>(0);
  const sparkleRef = useRef<SparkleCanvasHandle | null>(null);

  const recordKey = useMemo(
    () => getRaceRecordKey(operator, selectedTables),
    [operator, selectedTables]
  );
  const currentBestMs = bestTimes[recordKey] ?? null;

  useEffect(() => {
    if (racePhase !== 'running') return;
    const interval = window.setInterval(() => {
      setElapsedMs(performance.now() - startTimeRef.current);
    }, 50);
    return () => window.clearInterval(interval);
  }, [racePhase]);

  const toggleTable = (t: number) => {
    setSelectedTables((prev) => {
      let next: number[];
      if (prev.includes(t)) {
        if (prev.length === 1) return prev; // Keep at least 1 table selected
        next = prev.filter((item) => item !== t);
      } else {
        next = [...prev, t].sort((a, b) => a - b);
      }
      onUpdateConfig(operator, next);
      return next;
    });
  };

  const handleOperatorChange = (nextOp: Operator) => {
    setOperator(nextOp);
    onUpdateConfig(nextOp, selectedTables);
  };

  const startRace = () => {
    const nextQueue = generateRaceQueue(operator, selectedTables);
    setQueue(nextQueue);
    setCurrentIndex(0);
    setAnsweredCells({});
    setWrongCell(null);
    setErrorsCount(0);
    setElapsedMs(0);
    setIsNewRecord(false);
    startTimeRef.current = performance.now();
    setRacePhase('running');
    soundEngine.playSelectZone();
  };

  const handleCellClick = (num: number, idx: number) => {
    if (racePhase !== 'running') return;
    const currentQ = queue[currentIndex];
    if (!currentQ) return;

    if (num === currentQ.answer) {
      const col = idx % 10;
      const row = Math.floor(idx / 10);
      sparkleRef.current?.burstAtRatio((col + 0.5) / 10, (row + 0.5) / 10, '#10B981', 22);
      soundEngine.playCorrectAnswer(currentIndex + 1, true);

      setAnsweredCells((prev) => ({
        ...prev,
        [num]: (prev[num] ?? 0) + 1,
      }));
      setWrongCell(null);

      if (currentIndex + 1 >= queue.length) {
        const finalMs = performance.now() - startTimeRef.current;
        setElapsedMs(finalMs);
        const prevBest = bestTimes[recordKey];
        const beat = prevBest === undefined || finalMs < prevBest;
        setIsNewRecord(beat);
        onRecordFinish(recordKey, finalMs);
        setRacePhase('finished');
        sparkleRef.current?.celebrateVictory();
        soundEngine.playVictoryFanfare();
      } else {
        setCurrentIndex((i) => i + 1);
      }
    } else {
      setErrorsCount((e) => e + 1);
      setWrongCell(num);
      soundEngine.playWrongAnswer();
      window.setTimeout(() => setWrongCell(null), 400);
    }
  };

  const activeQuestion = queue[currentIndex];
  const progressPct = queue.length > 0 ? Math.round((currentIndex / queue.length) * 100) : 0;

  return (
    <div className="min-h-screen w-full bg-[#4F467A] text-slate-900 flex flex-col">
      {/* Top Bar */}
      <header className="bg-white/95 border-b border-slate-200 px-4 sm:px-6 py-2.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onGoHome}
              className="h-9 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Home className="w-4 h-4" />
              <span>Accueil</span>
            </button>

            <div className="flex items-center gap-2">
              <Timer className="w-5 h-5 text-emerald-600" />
              <h1 className="text-base sm:text-lg font-extrabold text-slate-900">
                La Course des Tables
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {currentBestMs !== null && (
              <div className="h-9 px-3 rounded-xl bg-amber-100 text-amber-950 font-bold text-xs sm:text-sm flex items-center gap-1.5 tabular-nums">
                <Trophy className="w-4 h-4 text-amber-600" />
                <span>Record : {formatElapsedMs(currentBestMs)}</span>
              </div>
            )}

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Activer le son' : 'Couper le son'}
              className="h-9 w-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer transition-colors"
            >
              {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-amber-700" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main 2-Column Race Studio */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT (65%): Crisp 1 to 100 Number Grid */}
        <section className="lg:col-span-8">
          <div className="relative rounded-3xl border-[5px] border-slate-900 bg-white shadow-xl overflow-hidden select-none">
            <SparkleCanvas ref={sparkleRef} />

            <div
              data-testid="race-grid"
              className="grid grid-cols-10"
              role="grid"
              aria-label="Grille des nombres de 1 à 100"
            >
              {GRID_NUMBERS.map((num, idx) => {
                const hitCount = answeredCells[num] ?? 0;
                const isHit = hitCount > 0;
                const isWrong = wrongCell === num;
                const isRightEdge = (idx + 1) % 10 === 0;
                const isBottomRow = idx >= 90;

                return (
                  <button
                    key={num}
                    type="button"
                    data-grid-number={num}
                    disabled={racePhase !== 'running'}
                    onClick={() => handleCellClick(num, idx)}
                    className={`aspect-[1.2/1] sm:aspect-[1.35/1] flex items-center justify-center text-base sm:text-xl md:text-2xl font-extrabold tabular-nums transition-colors ${
                      isRightEdge ? '' : 'border-r border-slate-800/40'
                    } ${isBottomRow ? '' : 'border-b border-slate-800/40'} ${
                      isWrong
                        ? 'bg-rose-500 text-white'
                        : isHit
                          ? 'bg-emerald-500 text-white'
                          : racePhase === 'running'
                            ? 'bg-white text-slate-900 hover:bg-amber-100 active:bg-amber-200 cursor-pointer'
                            : 'bg-slate-50/70 text-slate-700 cursor-default'
                    }`}
                  >
                    {num}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* RIGHT (35%): Setup / Active Chrono & Prompt / Finish Summary */}
        <aside className="lg:col-span-4 flex flex-col gap-4">
          {racePhase === 'setup' && (
            <div className="rounded-3xl bg-white p-5 shadow-xl border-4 border-white flex flex-col gap-4">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Prépare ta course
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Choisis l&apos;opération et une ou plusieurs tables à réviser sur la grille de 1 à 100.
                </p>
              </div>

              {/* Operator Choice */}
              <div>
                <div className="text-xs font-bold text-slate-700 mb-1.5">1. Opération</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {OPERATORS.map((op) => {
                    const active = operator === op.id;
                    return (
                      <button
                        key={op.id}
                        type="button"
                        onClick={() => handleOperatorChange(op.id)}
                        className={`py-2 px-2 rounded-xl border-2 text-xs sm:text-sm font-bold flex items-center justify-center gap-1 cursor-pointer transition-all ${
                          active
                            ? 'bg-indigo-600 border-indigo-700 text-white shadow-xs'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <span>{op.symbol}</span>
                        <span>{op.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Multi-Table Toggle Grid (1..10) */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-bold text-slate-700">
                    2. Tables à revoir ({selectedTables.length * 10} calculs)
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const all = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
                        setSelectedTables(all);
                        onUpdateConfig(operator, all);
                      }}
                      className="text-[11px] font-bold text-indigo-700 hover:underline cursor-pointer"
                    >
                      Toutes
                    </button>
                    <span className="text-slate-300">·</span>
                    <button
                      type="button"
                      onClick={() => {
                        const one = [selectedTables[0] ?? 1];
                        setSelectedTables(one);
                        onUpdateConfig(operator, one);
                      }}
                      className="text-[11px] font-bold text-slate-600 hover:underline cursor-pointer"
                    >
                      1 seule
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((t) => {
                    const selected = selectedTables.includes(t);
                    return (
                      <button
                        key={t}
                        type="button"
                        aria-pressed={selected}
                        aria-label={`Table de ${t}`}
                        onClick={() => toggleTable(t)}
                        className={`h-10 rounded-xl border-2 font-bold text-sm tabular-nums cursor-pointer transition-all ${
                          selected
                            ? 'bg-emerald-500 border-emerald-600 text-white shadow-xs'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>

              {currentBestMs !== null && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 flex items-center justify-between text-xs font-bold text-amber-900">
                  <span className="flex items-center gap-1.5">
                    <Trophy className="w-4 h-4 text-amber-600" />
                    Record actuel
                  </span>
                  <span className="tabular-nums text-sm">{formatElapsedMs(currentBestMs)}</span>
                </div>
              )}

              <button
                type="button"
                data-testid="start-race-btn"
                onClick={startRace}
                className="w-full py-3.5 px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 active:scale-[0.99] text-white font-bold text-base shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>C&apos;est parti !</span>
              </button>
            </div>
          )}

          {racePhase === 'running' && activeQuestion && (
            <>
              {/* Live Stopwatch Card */}
              <div className="rounded-3xl bg-white p-5 shadow-xl border-4 border-white flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-600">
                    Chrono · Tables {selectedTables.join(', ')}
                  </span>
                  <span
                    data-testid="race-progress"
                    className="text-xs font-extrabold text-indigo-700 tabular-nums"
                  >
                    {currentIndex} / {queue.length}
                  </span>
                </div>

                <div
                  data-testid="race-timer"
                  className="text-4xl sm:text-5xl font-extrabold text-slate-900 tabular-nums text-center tracking-tight"
                >
                  {formatElapsedMs(elapsedMs)}
                </div>

                {/* Progress Bar */}
                <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-lime-400 transition-all duration-150 rounded-full"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                {/* Active Equation Prompt */}
                <div className="rounded-2xl bg-amber-100 border-3 border-amber-400 p-5 text-center shadow-sm">
                  <div className="text-xs font-bold text-amber-900 mb-1">
                    Trouve la réponse sur la grille :
                  </div>
                  <div
                    data-testid="race-prompt"
                    className="text-3xl sm:text-4xl font-extrabold text-slate-900 tabular-nums"
                  >
                    {activeQuestion.promptText}
                  </div>
                </div>

                {/* Errors & Change Tables */}
                <div className="flex items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setRacePhase('setup')}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer transition-colors"
                  >
                    Changer les tables
                  </button>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-slate-600">ERREURS</span>
                    <div
                      data-testid="race-errors"
                      className="min-w-[54px] px-3 py-1 rounded-lg bg-rose-50 border-2 border-rose-200 text-center text-xl font-extrabold text-red-600 tabular-nums"
                    >
                      {errorsCount}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {racePhase === 'finished' && (
            <div
              data-testid="race-finished-card"
              className="rounded-3xl bg-white p-6 shadow-xl border-4 border-amber-300 text-center flex flex-col gap-4 animate-pop-bloom"
            >
              <div className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Course terminée !</span>
              </div>

              <h2 className="text-2xl font-extrabold text-slate-900">
                Bravo champion !
              </h2>

              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4">
                <div className="text-xs font-bold text-amber-800 mb-1">
                  {isNewRecord ? 'Nouveau record personnel !' : 'Ton temps final'}
                </div>
                <div
                  data-testid="race-final-time"
                  className="text-4xl font-extrabold text-slate-900 tabular-nums"
                >
                  {formatElapsedMs(elapsedMs)}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
                  <div className="text-xs font-semibold text-slate-500">Calculs</div>
                  <div className="text-2xl font-bold text-emerald-600 tabular-nums">
                    {queue.length}
                  </div>
                </div>
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
                  <div className="text-xs font-semibold text-slate-500">Erreurs</div>
                  <div
                    className={`text-2xl font-bold tabular-nums ${
                      errorsCount === 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {errorsCount}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={startRace}
                  className="w-full py-3.5 px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-base shadow-md flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-5 h-5" />
                  <span>Rejouer</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRacePhase('setup')}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm cursor-pointer transition-colors"
                >
                  Choisir d&apos;autres tables
                </button>
              </div>
            </div>
          )}
        </aside>
      </main>
    </div>
  );
}
