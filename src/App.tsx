import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Home,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ColoringBoard } from './components/ColoringBoard';
import { DrawingGalleryModal } from './components/DrawingGalleryModal';
import { LandingPage } from './components/LandingPage';
import type { SparkleCanvasHandle } from './components/SparkleCanvas';
import { StickerAlbumModal } from './components/StickerAlbumModal';
import { TableRaceView } from './components/TableRaceView';
import { TitleScreen } from './components/TitleScreen';
import { VictoryModal } from './components/VictoryModal';
import { getDrawingById, getDrawingsByOperator } from './data/drawingsIndex';
import { STICKERS } from './data/stickers';
import {
  formatSolvedEquation,
  generateDrawingChallenges,
  getNextEscalation,
  STAGE_LABELS,
  TABLE_OPTIONS,
  type ChallengeStage,
  type Operator,
  type TableSelection,
} from './game/mathEngine';
import { soundEngine } from './game/soundEffects';
import { loadProgress, saveProgress, type PlayerProgress } from './game/storage';

type GamePhase = 'landing' | 'title' | 'playing' | 'gameover' | 'race';

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [phase, setPhase] = useState<GamePhase>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return 'playing';
      if (params.get('mode') === 'race') return 'race';
    }
    return 'landing';
  });

  const [currentDrawingId, setCurrentDrawingId] = useState<string>(() => {
    const list = getDrawingsByOperator(loadProgress().operator);
    return list[0].id;
  });

  const [coloredZones, setColoredZones] = useState<Record<string, string>>({});
  const [selectedCalcZoneId, setSelectedCalcZoneId] = useState<string>('');
  const [errorsCount, setErrorsCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [wrongZoneId, setWrongZoneId] = useState<string | null>(null);
  const [sparkleBrushActive, setSparkleBrushActive] = useState(true);
  const [feedbackText, setFeedbackText] = useState<string>(
    'Choisis un calcul à droite, puis clique sur sa réponse dans le dessin !'
  );
  const [showGallery, setShowGallery] = useState(false);
  const [showAlbum, setShowAlbum] = useState(false);
  const [victoryInfo, setVictoryInfo] = useState<{
    stickerId: string;
    isNew: boolean;
  } | null>(null);

  const sparkleRef = useRef<SparkleCanvasHandle | null>(null);
  const drawing = useMemo(() => getDrawingById(currentDrawingId), [currentDrawingId]);

  useEffect(() => {
    soundEngine.setMuted(progress.muted);
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    document.body.dataset.state = phase;
  }, [phase]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'm' || e.key === 'M') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
        setProgress((prev) => ({ ...prev, muted: !prev.muted }));
      } else if (e.key === 'Escape') {
        setShowAlbum(false);
        setShowGallery(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const [challengeSeed, setChallengeSeed] = useState(1);

  // Generate 1 unique-answer calculation per zone (10 zones = 10 calculations) + shuffled display order
  const { zoneChallenges, zoneAnswers, orderedZoneIds } = useMemo(() => {
    const ids = drawing.zones.map((z) => z.id);
    const map = generateDrawingChallenges(
      ids,
      progress.operator,
      progress.table,
      progress.rangeMode,
      progress.stage,
      `${drawing.id}-${challengeSeed}`
    );
    const answers: Record<string, number> = {};
    ids.forEach((id) => {
      answers[id] = map[id].answer;
    });

    // Deterministic visual shuffle for the right-hand calculation list
    const shuffled = [...ids].sort((a, b) => {
      const ha = (map[a].answer * 37 + challengeSeed * 13) % 97;
      const hb = (map[b].answer * 37 + challengeSeed * 13) % 97;
      return ha - hb;
    });

    return { zoneChallenges: map, zoneAnswers: answers, orderedZoneIds: shuffled };
  }, [
    drawing,
    progress.operator,
    progress.table,
    progress.rangeMode,
    progress.stage,
    challengeSeed,
  ]);

  // Keep selectedCalcZoneId pointing to an existing unsolved zone
  const activeCalcZoneId = useMemo(() => {
    if (zoneChallenges[selectedCalcZoneId] && !coloredZones[selectedCalcZoneId]) {
      return selectedCalcZoneId;
    }
    return orderedZoneIds.find((id) => !coloredZones[id]) ?? orderedZoneIds[0];
  }, [selectedCalcZoneId, zoneChallenges, coloredZones, orderedZoneIds]);

  const activeChallenge = zoneChallenges[activeCalcZoneId];

  const resetDrawingBoard = useCallback((nextDrawingId: string) => {
    const target = getDrawingById(nextDrawingId);
    setCurrentDrawingId(target.id);
    setColoredZones({});
    setSelectedCalcZoneId('');
    setErrorsCount(0);
    setStreak(0);
    setWrongZoneId(null);
    setVictoryInfo(null);
    setChallengeSeed((s) => s + 1);
    setFeedbackText('Choisis un calcul à droite, puis clique sur sa réponse dans le dessin !');
  }, []);

  const handleStartFromTitle = useCallback(() => {
    const list = getDrawingsByOperator(progress.operator);
    const firstUnfinished = list.find((d) => !progress.completedDrawings.includes(d.id)) ?? list[0];
    setProgress((prev) => ({ ...prev, stage: 1 }));
    resetDrawingBoard(firstUnfinished.id);
    setPhase('playing');
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    soundEngine.playSelectZone();
  }, [progress.operator, progress.completedDrawings, resetDrawingBoard]);

  const handleChangeOperator = (op: Operator) => {
    setProgress((prev) => ({ ...prev, operator: op }));
    if (phase === 'playing') {
      const list = getDrawingsByOperator(op);
      resetDrawingBoard(list[0].id);
    }
  };

  const handleClickDrawingZone = (clickedZoneId: string) => {
    if (!activeChallenge || coloredZones[clickedZoneId]) return;

    const clickedAnswer = zoneAnswers[clickedZoneId];
    const targetZone = drawing.zones.find((z) => z.id === clickedZoneId);
    if (!targetZone) return;

    if (clickedAnswer === activeChallenge.answer) {
      // Correct match!
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setWrongZoneId(null);

      const isToddler = progress.rangeMode === 'under100';
      soundEngine.playCorrectAnswer(nextStreak, isToddler);

      sparkleRef.current?.burstAtRatio(
        targetZone.center.x / 400,
        targetZone.center.y / 340,
        targetZone.targetColor,
        32
      );

      const updatedZones = {
        ...coloredZones,
        [clickedZoneId]: targetZone.targetColor,
      };
      setColoredZones(updatedZones);

      const solvedText = formatSolvedEquation(activeChallenge);
      setFeedbackText(
        nextStreak >= 3
          ? `Bravo ! ${solvedText} · Série de ${nextStreak} !`
          : `Super ! ${solvedText}`
      );

      setProgress((prev) => ({
        ...prev,
        totalSolved: prev.totalSolved + 1,
        bestStreak: Math.max(prev.bestStreak, nextStreak),
      }));

      // Advance to next unsolved calculation in the list
      const nextUnsolved = orderedZoneIds.find((id) => !updatedZones[id]);
      if (nextUnsolved) {
        setSelectedCalcZoneId(nextUnsolved);
      } else {
        // Drawing complete! Unlock sticker & celebrate
        const stickerId = `sticker-${drawing.id}`;
        const alreadyUnlocked = progress.unlockedStickers.includes(stickerId);

        setProgress((prev) => ({
          ...prev,
          completedDrawings: prev.completedDrawings.includes(drawing.id)
            ? prev.completedDrawings
            : [...prev.completedDrawings, drawing.id],
          unlockedStickers: prev.unlockedStickers.includes(stickerId)
            ? prev.unlockedStickers
            : [...prev.unlockedStickers, stickerId],
        }));

        sparkleRef.current?.celebrateVictory();
        soundEngine.playVictoryFanfare();

        window.setTimeout(() => {
          setVictoryInfo({ stickerId, isNew: !alreadyUnlocked });
          setPhase('gameover');
        }, 450);
      }
    } else {
      // Wrong zone clicked -> increment Error counter + comical sound + soft flash
      setStreak(0);
      setErrorsCount((e) => e + 1);
      setWrongZoneId(clickedZoneId);
      soundEngine.playWrongAnswer();
      setFeedbackText(
        `Oups ! Ce n'est pas ${clickedAnswer} pour ${activeChallenge.equationText} — réessaie !`
      );
      window.setTimeout(() => setWrongZoneId(null), 500);
    }
  };

  const escalationPreview = useMemo(
    () => getNextEscalation(progress.table, progress.stage),
    [progress.table, progress.stage]
  );

  const handleNextDrawingWithEscalation = () => {
    if (escalationPreview.isTableCompleted) {
      setProgress((prev) => ({ ...prev, stage: 1 }));
      setVictoryInfo(null);
      setColoredZones({});
      setSelectedCalcZoneId('');
      setErrorsCount(0);
      setStreak(0);
      setPhase('title');
      return;
    }

    const list = getDrawingsByOperator(progress.operator);
    const currentIdx = list.findIndex((d) => d.id === drawing.id);
    const nextDrawing = list[(currentIdx + 1) % list.length];

    setProgress((prev) => ({
      ...prev,
      table: escalationPreview.nextTable,
      stage: escalationPreview.nextStage,
    }));
    resetDrawingBoard(nextDrawing.id);
    setPhase('playing');
  };

  const handlePlaceSticker = (stickerId: string) => {
    setProgress((prev) => ({
      ...prev,
      placedStickers: [
        ...prev.placedStickers,
        {
          instanceId: `${stickerId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          stickerId,
          x: 12 + Math.random() * 76,
          y: 22 + Math.random() * 58,
        },
      ],
    }));
  };

  const coloredCount = Object.keys(coloredZones).length;
  const totalZones = drawing.zones.length;
  const progressPct = Math.round((coloredCount / totalZones) * 100);
  const operatorDrawings = getDrawingsByOperator(progress.operator);
  const drawingIndex = operatorDrawings.findIndex((d) => d.id === drawing.id) + 1;
  const victorySticker =
    STICKERS.find((s) => s.id === victoryInfo?.stickerId) ?? STICKERS[0];

  const activeZoneColor =
    drawing.zones.find((z) => z.id === activeCalcZoneId)?.targetColor ?? '#FFCA3A';

  const bestOverallRaceMs = useMemo(() => {
    const times = Object.values(progress.raceBestTimes);
    return times.length > 0 ? Math.min(...times) : null;
  }, [progress.raceBestTimes]);

  return (
    <div className="min-h-screen w-full bg-[#7E5782] text-slate-900">
      {phase === 'landing' ? (
        <LandingPage
          unlockedStickersCount={progress.unlockedStickers.length}
          completedDrawingsCount={progress.completedDrawings.length}
          bestOverallRaceMs={bestOverallRaceMs}
          onChooseColoring={() => setPhase('title')}
          onChooseRace={() => setPhase('race')}
          onOpenAlbum={() => setShowAlbum(true)}
        />
      ) : phase === 'race' ? (
        <TableRaceView
          initialOperator={progress.raceOperator}
          initialTables={progress.raceTables}
          bestTimes={progress.raceBestTimes}
          muted={progress.muted}
          onToggleMute={() => setProgress((prev) => ({ ...prev, muted: !prev.muted }))}
          onUpdateConfig={(op, tables) =>
            setProgress((prev) => ({ ...prev, raceOperator: op, raceTables: tables }))
          }
          onRecordFinish={(key, elapsedMs) =>
            setProgress((prev) => {
              const existing = prev.raceBestTimes[key];
              if (existing !== undefined && existing <= elapsedMs) return prev;
              return {
                ...prev,
                raceBestTimes: {
                  ...prev.raceBestTimes,
                  [key]: elapsedMs,
                },
              };
            })
          }
          onGoHome={() => setPhase('landing')}
        />
      ) : phase === 'title' ? (
        <TitleScreen
          operator={progress.operator}
          table={progress.table}
          rangeMode={progress.rangeMode}
          unlockedStickersCount={progress.unlockedStickers.length}
          onChangeOperator={handleChangeOperator}
          onChangeTable={(t) => setProgress((prev) => ({ ...prev, table: t }))}
          onChangeRangeMode={(mode) => setProgress((prev) => ({ ...prev, rangeMode: mode }))}
          onStart={handleStartFromTitle}
          onOpenAlbum={() => setShowAlbum(true)}
          onBackToMenu={() => setPhase('landing')}
        />
      ) : (
        <div className="min-h-screen flex flex-col">
          {/* Compact Studio Game HUD Bar */}
          <header className="sm:sticky sm:top-0 z-30 bg-white/95 border-b border-slate-200 px-3 sm:px-6 py-2">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
              {/* Left: Home & Gallery */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPhase('landing')}
                  aria-label="Retour à l'accueil"
                  className="h-9 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Home className="w-4 h-4" />
                  <span className="hidden sm:inline">Accueil</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowGallery(true)}
                  className="h-9 px-3 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 font-bold text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-sky-600" />
                  <span className="truncate max-w-[130px] sm:max-w-none">
                    {drawing.title} ({drawingIndex}/10)
                  </span>
                </button>
              </div>

              {/* Center: Operator, Table, Grade & <100/>100 */}
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <div className="inline-flex rounded-xl bg-slate-100 p-0.5" role="group" aria-label="Opérateur">
                  {(['+', '-', '×'] as Operator[]).map((op) => (
                    <button
                      key={op}
                      type="button"
                      onClick={() => handleChangeOperator(op)}
                      aria-label={`Table ${op === '+' ? 'Addition' : op === '-' ? 'Soustraction' : 'Multiplication'}`}
                      className={`w-8 h-8 rounded-lg font-bold text-sm transition-colors cursor-pointer ${
                        progress.operator === op
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {op === '-' ? '−' : op}
                    </button>
                  ))}
                </div>

                <label className="sr-only" htmlFor="hud-table-select">
                  Table
                </label>
                <select
                  id="hud-table-select"
                  value={String(progress.table)}
                  onChange={(e) => {
                    const raw = e.target.value;
                    const nextTable: TableSelection =
                      raw === 'mix' ? 'mix' : (Number(raw) as TableSelection);
                    setProgress((prev) => ({ ...prev, table: nextTable, stage: 1 }));
                    setColoredZones({});
                    setSelectedCalcZoneId('');
                    setErrorsCount(0);
                    setChallengeSeed((s) => s + 1);
                  }}
                  className="h-9 px-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs sm:text-sm font-bold text-indigo-900 cursor-pointer"
                >
                  {TABLE_OPTIONS.map((t) => (
                    <option key={String(t.id)} value={String(t.id)}>
                      {t.id === 'mix' ? 'Toutes tables' : `Table de ${t.label}`}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() =>
                    setProgress((prev) => ({
                      ...prev,
                      rangeMode: prev.rangeMode === 'under100' ? 'over100' : 'under100',
                    }))
                  }
                  className={`h-9 px-2.5 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    progress.rangeMode === 'under100'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-orange-50 border-orange-200 text-orange-800'
                  }`}
                >
                  {progress.rangeMode === 'under100' ? '< 100' : '> 100'}
                </button>
              </div>

              {/* Right: Stickers & Sparkle Brush */}
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => setShowAlbum(true)}
                  className="h-9 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Award className="w-4 h-4 text-amber-600" />
                  <span className="tabular-nums">
                    {progress.unlockedStickers.length}/{STICKERS.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSparkleBrushActive((v) => !v)}
                  aria-pressed={sparkleBrushActive}
                  aria-label="Activer ou désactiver le pinceau scintillant"
                  className={`h-9 px-2.5 rounded-xl border font-bold text-xs sm:text-sm flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    sparkleBrushActive
                      ? 'bg-violet-600 border-violet-700 text-white'
                      : 'bg-slate-100 border-slate-200 text-slate-600'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span className="hidden md:inline">Pinceau</span>
                </button>
              </div>
            </div>
          </header>

          {/* Main 2-Column Coloring Studio Layout (Matching reference image) */}
          <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* LEFT (~68%): Interactive White Drawing Canvas */}
            <section className="lg:col-span-8 flex flex-col gap-3">
              <ColoringBoard
                drawing={drawing}
                zoneAnswers={zoneAnswers}
                coloredZones={coloredZones}
                wrongZoneId={wrongZoneId}
                sparkleBrushActive={sparkleBrushActive}
                brushColor={activeZoneColor}
                onClickZone={handleClickDrawingZone}
                sparkleRef={sparkleRef}
              />

              {/* Subtle Feedback & Reset Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-white/95 border border-white/60 shadow-sm">
                <p
                  data-testid="feedback-banner"
                  className="text-sm font-bold text-slate-800"
                >
                  {feedbackText}
                </p>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs font-bold text-slate-600 tabular-nums">
                    {coloredCount} / {totalZones} coloriées
                  </span>
                  <button
                    type="button"
                    onClick={() => resetDrawingBoard(drawing.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Effacer
                  </button>
                </div>
              </div>
            </section>

            {/* RIGHT (~32%): Vertical Progress Bar + Calculation Stack + Sound + Error Counter */}
            <aside className="lg:col-span-4 flex flex-col gap-4">
              {/* Stage Escalation Strip */}
              <div className="rounded-2xl bg-white/95 p-3 shadow-sm">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-bold text-slate-700">
                    {progress.table === 'mix' ? 'Toutes tables' : `Table de ${progress.table}`} ·{' '}
                    {STAGE_LABELS[progress.stage].short}
                  </span>
                  <span className="text-[11px] font-bold text-indigo-700">
                    {STAGE_LABELS[progress.stage].pattern}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {([1, 2, 3, 4] as ChallengeStage[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        setProgress((prev) => ({ ...prev, stage: st }));
                        setColoredZones({});
                        setChallengeSeed((s) => s + 1);
                      }}
                      aria-label={`Étape ${st} : ${STAGE_LABELS[st].pattern}`}
                      className={`py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                        progress.stage === st
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      Niv. {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Vertical Progress Bar + Calculation List */}
              <div className="flex items-stretch gap-3">
                {/* Vertical Green Progress Bar (matching reference image) */}
                <div
                  aria-label={`Progression ${progressPct}%`}
                  className="w-3 rounded-full bg-slate-900/25 border border-white/50 overflow-hidden flex flex-col justify-end shrink-0"
                >
                  <div
                    className="w-full bg-lime-400 transition-all duration-300 rounded-full"
                    style={{ height: `${progressPct}%` }}
                  />
                </div>

                {/* Calculation Buttons Stack (10 calculations) */}
                <div
                  data-testid="calculation-list"
                  className="flex-1 flex flex-col gap-1.5"
                >
                  {orderedZoneIds.map((zoneId) => {
                    const ch = zoneChallenges[zoneId];
                    const solvedColor = coloredZones[zoneId];
                    const isSolved = Boolean(solvedColor);
                    const isSelected = zoneId === activeCalcZoneId && !isSolved;

                    return (
                      <button
                        key={zoneId}
                        type="button"
                        data-calc-zone={zoneId}
                        data-calc-answer={ch.answer}
                        disabled={isSolved}
                        onClick={() => {
                          setSelectedCalcZoneId(zoneId);
                          soundEngine.playSelectZone();
                          setFeedbackText(
                            `Calcul choisi : ${ch.equationText} — clique sur la réponse dans le dessin !`
                          );
                        }}
                        style={
                          isSolved
                            ? { backgroundColor: solvedColor, borderColor: '#FFFFFF' }
                            : undefined
                        }
                        className={`w-full py-1.5 px-4 rounded-xl border-2 font-bold text-lg sm:text-xl tabular-nums transition-all flex items-center justify-between cursor-pointer ${
                          isSolved
                            ? 'text-white shadow-xs opacity-90 cursor-default'
                            : isSelected
                              ? 'bg-amber-100 border-amber-400 text-slate-900 shadow-md scale-[1.02]'
                              : 'bg-white border-slate-900/80 text-slate-900 hover:bg-amber-50'
                        }`}
                      >
                        <span className="flex-1 text-center">
                          {isSolved ? formatSolvedEquation(ch) : ch.equationText}
                        </span>
                        {isSolved && <Check className="w-5 h-5 shrink-0 stroke-[3]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bottom Right Controls: Sound Toggle + Error Counter (Matching reference image!) */}
              <div className="flex items-center justify-between gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => setProgress((prev) => ({ ...prev, muted: !prev.muted }))}
                  aria-label={progress.muted ? 'Activer le son' : 'Couper le son'}
                  className="w-16 h-16 rounded-2xl bg-white/95 hover:bg-white border-2 border-slate-900/70 text-amber-700 flex items-center justify-center shadow-md transition-transform active:scale-95 cursor-pointer"
                >
                  {progress.muted ? (
                    <VolumeX className="w-8 h-8 text-slate-400" />
                  ) : (
                    <Volume2 className="w-8 h-8 text-amber-700" />
                  )}
                </button>

                <div
                  data-testid="error-counter"
                  className="flex flex-col items-center justify-center"
                >
                  <div className="min-w-[116px] px-4 py-1.5 rounded-lg bg-white border-2 border-slate-900/70 text-center shadow-sm">
                    <span className="text-3xl sm:text-4xl font-extrabold text-red-600 tabular-nums leading-none">
                      {errorsCount}
                    </span>
                  </div>
                  <span className="text-xs font-extrabold tracking-wider text-white mt-1">
                    ERREURS
                  </span>
                </div>
              </div>
            </aside>
          </main>
        </div>
      )}

      {/* Modals */}
      {phase === 'gameover' && victoryInfo && !showAlbum && !showGallery && (
        <VictoryModal
          drawingTitle={drawing.title}
          zonesCount={totalZones}
          errorsCount={errorsCount}
          nextChallengeHint={escalationPreview.description}
          isTableCompleted={escalationPreview.isTableCompleted}
          unlockedSticker={victorySticker}
          isNewSticker={victoryInfo.isNew}
          onNextDrawing={handleNextDrawingWithEscalation}
          onReplay={() => {
            resetDrawingBoard(drawing.id);
            setPhase('playing');
          }}
          onOpenAlbum={() => setShowAlbum(true)}
        />
      )}

      {showGallery && (
        <DrawingGalleryModal
          currentOperator={progress.operator}
          currentDrawingId={drawing.id}
          completedDrawings={progress.completedDrawings}
          onSelectDrawing={(drawingId, op) => {
            setProgress((prev) => ({ ...prev, operator: op }));
            resetDrawingBoard(drawingId);
            setShowGallery(false);
            setPhase('playing');
          }}
          onClose={() => setShowGallery(false)}
        />
      )}

      {showAlbum && (
        <StickerAlbumModal
          unlockedStickers={progress.unlockedStickers}
          placedStickers={progress.placedStickers}
          onPlaceSticker={handlePlaceSticker}
          onClearBoard={() => setProgress((prev) => ({ ...prev, placedStickers: [] }))}
          onClose={() => setShowAlbum(false)}
        />
      )}
    </div>
  );
}
