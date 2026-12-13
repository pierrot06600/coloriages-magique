import { useEffect } from 'react';
import { ArrowLeft, Award, Palette, Play } from 'lucide-react';
import titleStudioBg from '../assets/images/title_studio_bg_1797158813754.jpg';
import mascotPaintbrush from '../assets/images/mascot_paintbrush_1797158813805.jpg';
import {
  TABLE_OPTIONS,
  type NumberRangeMode,
  type Operator,
  type TableSelection,
} from '../game/mathEngine';
import { STICKERS } from '../data/stickers';

interface TitleScreenProps {
  operator: Operator;
  table: TableSelection;
  rangeMode: NumberRangeMode;
  unlockedStickersCount: number;
  onChangeOperator: (op: Operator) => void;
  onChangeTable: (table: TableSelection) => void;
  onChangeRangeMode: (mode: NumberRangeMode) => void;
  onStart: () => void;
  onOpenAlbum: () => void;
  onBackToMenu: () => void;
}

const OPERATORS: Array<{ id: Operator; label: string; symbol: string; colorClass: string }> = [
  { id: '+', label: 'Addition', symbol: '+', colorClass: 'bg-rose-500 text-white border-rose-600' },
  { id: '-', label: 'Soustraction', symbol: '−', colorClass: 'bg-sky-500 text-white border-sky-600' },
  { id: '×', label: 'Multiplication', symbol: '×', colorClass: 'bg-violet-600 text-white border-violet-700' },
];

export function TitleScreen({
  operator,
  table,
  rangeMode,
  unlockedStickersCount,
  onChangeOperator,
  onChangeTable,
  onChangeRangeMode,
  onStart,
  onOpenAlbum,
  onBackToMenu,
}: TitleScreenProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'SELECT') return;
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onStart]);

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
        className="pointer-events-none fixed inset-0 bg-gradient-to-b from-white/30 via-transparent to-amber-50/40"
      />

      {/* Centered Paper Canvas Card */}
      <main className="relative z-10 w-full max-w-3xl rounded-3xl bg-white/95 p-5 md:p-8 shadow-xl border-4 border-white">
        <div className="mb-3 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToMenu}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Menu des jeux</span>
          </button>
        </div>

        {/* Title Lockup with Mascot + Custom SVG Emblem */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-5 text-center sm:text-left">
          <div className="w-18 h-18 md:w-22 md:h-22 rounded-full overflow-hidden border-4 border-amber-300 shadow-md shrink-0 animate-gentle-float bg-amber-50">
            <img
              src={mascotPaintbrush}
              alt="Mascotte Pinceau Magique"
              className="w-full h-full object-cover"
            />
          </div>

          <div>
            <svg
              viewBox="0 0 360 54"
              className="w-64 md:w-80 h-auto mx-auto sm:mx-0"
              role="img"
              aria-label="Pinceau Magique"
            >
              <text
                x="4"
                y="40"
                fontFamily="ui-rounded, 'SF Pro Rounded', system-ui, sans-serif"
                fontSize="38"
                fontWeight="800"
                fill="#1E293B"
                stroke="#FDE047"
                strokeWidth="6"
                style={{ paintOrder: 'stroke fill' }}
              >
                Pinceau Magique
              </text>
            </svg>
            <p className="text-sm font-semibold text-slate-600 mt-0.5">
              Choisis ta table, clique sur un calcul puis touche la bonne réponse sur le dessin !
            </p>
          </div>
        </div>

        {/* 1. Operator Selection */}
        <section className="mb-4" aria-label="Choix de l'opération">
          <h2 className="text-xs font-bold text-slate-700 mb-1.5">1. Opération</h2>
          <div className="grid grid-cols-3 gap-2">
            {OPERATORS.map((op) => {
              const selected = operator === op.id;
              return (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => onChangeOperator(op.id)}
                  className={`py-2.5 px-3 rounded-2xl border-2 font-bold text-sm md:text-base transition-all flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer ${
                    selected
                      ? `${op.colorClass} shadow-md`
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span className="text-lg leading-none">{op.symbol}</span>
                  <span>{op.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Table Selection (1..10 or Mix) */}
        <section className="mb-4" aria-label="Choix de la table">
          <h2 className="text-xs font-bold text-slate-700 mb-1.5">2. Choisis ta table (10 calculs)</h2>
          <div className="grid grid-cols-6 sm:grid-cols-11 gap-1.5">
            {TABLE_OPTIONS.map((item) => {
              const selected = table === item.id;
              return (
                <button
                  key={String(item.id)}
                  type="button"
                  onClick={() => onChangeTable(item.id)}
                  aria-label={item.id === 'mix' ? 'Toutes les tables' : `Table de ${item.label}`}
                  className={`h-10 rounded-xl border-2 font-bold text-sm tabular-nums transition-all cursor-pointer ${
                    selected
                      ? 'bg-indigo-600 border-indigo-700 text-white shadow-sm'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Range (< 100 vs > 100) */}
        <section className="mb-6" aria-label="Choix de la difficulté">
          <h2 className="text-xs font-bold text-slate-700 mb-1.5">3. Difficulté des nombres</h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onChangeRangeMode('under100')}
              className={`py-3 px-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                rangeMode === 'under100'
                  ? 'bg-emerald-500 border-emerald-600 text-white shadow-sm'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <div className="font-bold text-sm sm:text-base">Doux (&lt; 100)</div>
              <div className={`text-xs ${rangeMode === 'under100' ? 'text-emerald-50' : 'text-slate-500'}`}>
                Tout-petits &amp; tables classiques
              </div>
            </button>

            <button
              type="button"
              onClick={() => onChangeRangeMode('over100')}
              className={`py-3 px-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                rangeMode === 'over100'
                  ? 'bg-orange-500 border-orange-600 text-white shadow-sm'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <div className="font-bold text-sm sm:text-base">Défi (&gt; 100)</div>
              <div className={`text-xs ${rangeMode === 'over100' ? 'text-orange-50' : 'text-slate-500'}`}>
                Grands nombres au-delà de 100
              </div>
            </button>
          </div>
        </section>

        {/* Primary & Secondary CTAs */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <button
            type="button"
            data-start="true"
            onClick={onStart}
            className="flex-1 py-3.5 px-6 rounded-2xl bg-emerald-500 hover:bg-emerald-600 active:scale-[0.99] text-white font-bold text-lg shadow-lg transition-all flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>Commencer à colorier !</span>
          </button>

          <button
            type="button"
            onClick={onOpenAlbum}
            className="py-3.5 px-5 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-sm transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Award className="w-5 h-5 text-amber-600" />
            <span className="tabular-nums">
              Autocollants ({unlockedStickersCount}/{STICKERS.length})
            </span>
          </button>
        </div>

        {/* Clean single-line hint */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-slate-500">
          <Palette className="w-3.5 h-3.5 text-slate-400" />
          <span>Entrée ou Espace : Jouer · 4 niveaux par table · 10 calculs par niveau</span>
        </div>
      </main>
    </div>
  );
}
