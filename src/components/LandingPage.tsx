import { Award, Brush, Play, Timer, Trophy } from 'lucide-react';
import titleStudioBg from '../assets/images/title_studio_bg_1797158813754.jpg';
import mascotPaintbrush from '../assets/images/mascot_paintbrush_1797158813805.jpg';
import { STICKERS } from '../data/stickers';
import { formatElapsedMs } from '../game/raceEngine';

interface LandingPageProps {
  unlockedStickersCount: number;
  completedDrawingsCount: number;
  bestOverallRaceMs: number | null;
  onChooseColoring: () => void;
  onChooseRace: () => void;
  onOpenAlbum: () => void;
}

export function LandingPage({
  unlockedStickersCount,
  completedDrawingsCount,
  bestOverallRaceMs,
  onChooseColoring,
  onChooseRace,
  onOpenAlbum,
}: LandingPageProps) {
  return (
    <div className="relative min-h-screen w-full overflow-x-hidden flex flex-col items-center justify-center p-4 md:p-6 bg-[#FAF6EE]">
      {/* Illustrated Storybook Studio Backdrop */}
      <img
        src={titleStudioBg}
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-85"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-gradient-to-b from-white/35 via-transparent to-amber-50/45"
      />

      <main className="relative z-10 w-full max-w-4xl rounded-3xl bg-white/95 p-6 md:p-8 shadow-xl border-4 border-white">
        {/* Header with Mascot & Title */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
          <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            <div className="w-18 h-18 md:w-20 md:h-20 rounded-full overflow-hidden border-4 border-amber-300 shadow-md shrink-0 bg-amber-50">
              <img
                src={mascotPaintbrush}
                alt="Mascotte Pinceau Magique"
                className="w-full h-full object-cover"
              />
            </div>

            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
                L&apos;Atelier des Tables
              </h1>
              <p className="text-sm md:text-base font-semibold text-slate-600 mt-0.5">
                Choisis ton jeu pour réviser les tables en t&apos;amusant !
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenAlbum}
            className="py-2.5 px-4 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-sm transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Award className="w-4 h-4 text-amber-600" />
            <span className="tabular-nums">
              Autocollants ({unlockedStickersCount}/{STICKERS.length})
            </span>
          </button>
        </div>

        {/* Two Game Mode Choice Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Mode 1: Pinceau Magique */}
          <section
            aria-label="Pinceau Magique"
            className="group rounded-3xl border-3 border-violet-200 bg-gradient-to-br from-violet-50 via-white to-rose-50 p-6 flex flex-col justify-between shadow-sm hover:shadow-md hover:border-violet-400 transition-all"
          >
            <div>
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="w-14 h-14 rounded-2xl bg-violet-600 text-white flex items-center justify-center shadow-md">
                  <Brush className="w-7 h-7" />
                </div>
                <span className="px-3 py-1 rounded-xl bg-violet-100 text-violet-900 text-xs font-bold tabular-nums">
                  {completedDrawingsCount}/30 dessins
                </span>
              </div>

              <h2 className="text-2xl font-extrabold text-slate-900 mb-2">
                Pinceau Magique
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-5">
                Colorie 30 dessins animés et scintillants en résolvant les 4 niveaux de chaque table (+, −, ×) pour collectionner tous les autocollants.
              </p>
            </div>

            <button
              type="button"
              data-testid="choose-coloring"
              onClick={onChooseColoring}
              className="w-full py-3.5 px-5 rounded-2xl bg-violet-600 hover:bg-violet-700 active:scale-[0.99] text-white font-bold text-base shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Jouer au Pinceau Magique</span>
            </button>
          </section>

          {/* Mode 2: La Course des Tables */}
          <section
            aria-label="La Course des Tables"
            className="group rounded-3xl border-3 border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-sky-50 p-6 flex flex-col justify-between shadow-sm hover:shadow-md hover:border-emerald-400 transition-all"
          >
            <div>
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-md">
                  <Timer className="w-7 h-7" />
                </div>
                {bestOverallRaceMs !== null ? (
                  <span className="px-3 py-1 rounded-xl bg-amber-100 text-amber-900 text-xs font-bold flex items-center gap-1 tabular-nums">
                    <Trophy className="w-3.5 h-3.5 text-amber-600" />
                    Record {formatElapsedMs(bestOverallRaceMs)}
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-xl bg-emerald-100 text-emerald-900 text-xs font-bold">
                    Grille 1 à 100
                  </span>
                )}
              </div>

              <h2 className="text-2xl font-extrabold text-slate-900 mb-2">
                La Course des Tables
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-4">
                Choisis une ou plusieurs tables à réviser et clique le plus vite possible sur les bonnes réponses dans la grille de 1 à 100 !
              </p>

              {/* Crisp mini 1..20 preview strip inspired by the 100-grid */}
              <div
                aria-hidden="true"
                className="mb-5 rounded-xl border-2 border-slate-800 bg-white overflow-hidden grid grid-cols-10 text-[11px] font-extrabold text-slate-800 tabular-nums"
              >
                {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                  <div
                    key={n}
                    className={`py-1 text-center border-r border-b border-slate-300 ${
                      n === 6 || n === 14 ? 'bg-emerald-500 text-white' : ''
                    }`}
                  >
                    {n}
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              data-testid="choose-race"
              onClick={onChooseRace}
              className="w-full py-3.5 px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 active:scale-[0.99] text-white font-bold text-base shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Timer className="w-5 h-5" />
              <span>Lancer la Course des Tables</span>
            </button>
          </section>
        </div>
      </main>
    </div>
  );
}
